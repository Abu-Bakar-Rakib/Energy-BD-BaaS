from datetime import timedelta
from django.db import transaction
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import CustomerProfile, MembershipCard, Notification
from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from apps.accounts.utils import log_audit, notify_user
from apps.batteries.models import Battery, BatteryAssignment, MaintenanceRecord
from apps.stations.models import Station
from apps.subscriptions.models import Subscription
from .models import Invoice, Payment, SwapTransaction
from .serializers import InvoiceSerializer, PaymentSerializer, SwapTransactionSerializer


class SwapTransactionViewSet(viewsets.ModelViewSet):
    http_method_names = ['get', 'post', 'head', 'options']
    queryset = SwapTransaction.objects.select_related(
        'customer__user', 'station', 'returned_battery', 'issued_battery__model', 'subscription__plan', 'processed_by'
    ).all()
    serializer_class = SwapTransactionSerializer
    filterset_fields = ['station', 'customer', 'status']
    search_fields = ['transaction_code', 'customer__customer_code', 'issued_battery__battery_code', 'returned_battery__battery_code']

    def get_queryset(self):
        user = self.request.user
        if user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
            return self.queryset
        if user.role == 'STATION_OPERATOR':
            if user.assigned_station_id:
                return self.queryset.filter(station_id=user.assigned_station_id)
            return self.queryset
        profile = getattr(user, 'customer_profile', None)
        if profile:
            return self.queryset.filter(customer=profile)
        return self.queryset.none()

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.IsAuthenticated()]
        return [IsStaffUser()]

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        customer_id = request.data.get('customer')
        station_id = request.data.get('station')
        issued_battery_id = request.data.get('issued_battery')
        returned_battery_id = request.data.get('returned_battery')
        notes = request.data.get('notes', '')

        customer = CustomerProfile.objects.select_related('user').filter(id=customer_id).first()
        if not customer:
            return Response({'detail': 'Customer not found.'}, status=status.HTTP_404_NOT_FOUND)
        if customer.account_status != CustomerProfile.AccountStatus.ACTIVE:
            return Response({'detail': f'Customer account is {customer.account_status}.'}, status=status.HTTP_400_BAD_REQUEST)
        if customer.verification_status != CustomerProfile.VerificationStatus.VERIFIED:
            return Response(
                {'detail': 'Customer account is pending admin verification and cannot swap batteries yet.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not customer.membership_cards.filter(status=MembershipCard.Status.ACTIVE).exists():
            return Response(
                {'detail': 'Customer does not have an active membership card.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        station = Station.objects.filter(id=station_id).first()
        if not station:
            return Response({'detail': 'Station not found.'}, status=status.HTTP_404_NOT_FOUND)
        if station.status != Station.Status.ACTIVE:
            return Response({'detail': f'Station {station.name} is currently {station.status}.'}, status=status.HTTP_400_BAD_REQUEST)

        if request.user.role == 'STATION_OPERATOR' and request.user.assigned_station_id:
            if request.user.assigned_station_id != station.id:
                return Response({'detail': 'Station operators can only record swaps at their assigned station.'}, status=status.HTTP_403_FORBIDDEN)

        today = timezone.now().date()
        active_sub = (
            Subscription.objects.select_for_update()
            .select_related('plan')
            .filter(customer=customer, status=Subscription.Status.ACTIVE, end_date__gte=today)
            .first()
        )
        if not active_sub:
            return Response({'detail': 'Customer does not have an active, non-expired subscription.'}, status=status.HTTP_400_BAD_REQUEST)

        if active_sub.plan.swap_limit is not None and active_sub.swaps_used >= active_sub.plan.swap_limit:
            return Response({'detail': 'Customer has reached the swap limit for their current subscription cycle.'}, status=status.HTTP_400_BAD_REQUEST)

        issued_battery = Battery.objects.select_for_update().select_related('model').filter(id=issued_battery_id).first()
        if not issued_battery:
            return Response({'detail': 'Issued battery not found.'}, status=status.HTTP_404_NOT_FOUND)
        if issued_battery.status not in (Battery.Status.AVAILABLE, Battery.Status.AT_STATION):
            return Response(
                {'detail': f'Issued battery {issued_battery.battery_code} is {issued_battery.status} and not available for swap.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if issued_battery.current_station_id and issued_battery.current_station_id != station.id:
            return Response(
                {'detail': f'Battery {issued_battery.battery_code} is located at another station ({issued_battery.current_station.name}).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        compatible_ids = list(active_sub.plan.compatible_battery_models.values_list('id', flat=True))
        if compatible_ids and issued_battery.model_id not in compatible_ids:
            return Response(
                {'detail': f'Battery model {issued_battery.model.name} is not compatible with {active_sub.plan.name}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        returned_battery = None
        if returned_battery_id:
            returned_battery = Battery.objects.select_for_update().filter(id=returned_battery_id).first()
            if not returned_battery:
                return Response({'detail': 'Returned battery not found.'}, status=status.HTTP_404_NOT_FOUND)
            if returned_battery.id == issued_battery.id:
                return Response({'detail': 'Returned battery and issued battery cannot be the same.'}, status=status.HTTP_400_BAD_REQUEST)
            if returned_battery.assigned_customer_id != customer.id:
                return Response(
                    {'detail': f'Battery {returned_battery.battery_code} is not currently assigned to this customer.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            returned_battery.status = Battery.Status.AT_STATION
            returned_battery.current_station = station
            returned_battery.assigned_customer = None
            returned_battery.cycle_count += 1
            returned_battery.save()

            BatteryAssignment.objects.create(
                battery=returned_battery,
                assignment_type=BatteryAssignment.AssignmentType.RETURN_FROM_CUSTOMER,
                customer=customer,
                station=station,
                assigned_by=request.user,
                notes=f'Returned during swap at {station.code}',
            )

        issued_battery.status = Battery.Status.ASSIGNED
        issued_battery.assigned_customer = customer
        issued_battery.current_station = None
        issued_battery.save()

        BatteryAssignment.objects.create(
            battery=issued_battery,
            assignment_type=BatteryAssignment.AssignmentType.TO_CUSTOMER,
            customer=customer,
            station=station,
            assigned_by=request.user,
            notes=f'Issued during swap at {station.code}',
        )

        active_sub.swaps_used += 1
        active_sub.save(update_fields=['swaps_used', 'updated_at'])

        swap = SwapTransaction.objects.create(
            customer=customer,
            station=station,
            returned_battery=returned_battery,
            issued_battery=issued_battery,
            subscription=active_sub,
            processed_by=request.user,
            status=SwapTransaction.Status.COMPLETED,
            notes=notes,
        )

        log_audit(
            request.user,
            'SWAP_COMPLETED',
            'SwapTransaction',
            swap.id,
            {
                'transaction_code': swap.transaction_code,
                'customer_code': customer.customer_code,
                'station': station.code,
                'issued': issued_battery.battery_code,
                'returned': returned_battery.battery_code if returned_battery else None,
            },
            request,
        )
        notify_user(
            customer.user,
            'Battery Swap Completed',
            f'Swap {swap.transaction_code} completed at {station.name}. Issued battery: {issued_battery.battery_code}.',
            Notification.Type.SWAP,
        )
        return Response(SwapTransactionSerializer(swap).data, status=status.HTTP_201_CREATED)


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('customer__user', 'subscription__plan', 'invoice').all()
    serializer_class = PaymentSerializer
    filterset_fields = ['status', 'payment_method', 'customer']
    search_fields = ['payment_reference', 'customer__customer_code', 'customer__user__first_name', 'customer__user__last_name']

    def get_queryset(self):
        user = self.request.user
        if user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
            return self.queryset
        profile = getattr(user, 'customer_profile', None)
        if profile:
            return self.queryset.filter(customer=profile)
        return self.queryset.none()

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.IsAuthenticated()]
        return [IsOperationsOrSuperAdmin()]

    @transaction.atomic
    def perform_create(self, serializer):
        payment = serializer.save(
            recorded_by=self.request.user,
            paid_at=timezone.now() if serializer.validated_data.get('status', Payment.Status.PAID) == Payment.Status.PAID else None,
        )
        invoice_status = Invoice.Status.PAID if payment.status == Payment.Status.PAID else Invoice.Status.UNPAID
        Invoice.objects.create(
            payment=payment,
            customer=payment.customer,
            subscription=payment.subscription,
            amount_bdt=payment.amount_bdt,
            tax_bdt=0,
            total_bdt=payment.amount_bdt,
            status=invoice_status,
            due_date=timezone.now().date(),
        )
        log_audit(self.request.user, 'PAYMENT_RECORDED', 'Payment', payment.id, {'ref': payment.payment_reference}, self.request)

    @action(detail=False, methods=['get'], permission_classes=[IsOperationsOrSuperAdmin])
    def revenue_report(self, request):
        paid_qs = Payment.objects.filter(status=Payment.Status.PAID)
        total_revenue = paid_qs.aggregate(total=Sum('amount_bdt'))['total'] or 0
        by_method = list(paid_qs.values('payment_method').annotate(total=Sum('amount_bdt'), count=Count('id')))
        by_status = list(Payment.objects.values('status').annotate(total=Sum('amount_bdt'), count=Count('id')))
        monthly = list(
            paid_qs.annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(revenue=Sum('amount_bdt'), count=Count('id'))
            .order_by('month')
        )
        return Response({
            'total_revenue_bdt': total_revenue,
            'by_method': by_method,
            'by_status': by_status,
            'monthly': monthly,
        })


class InvoiceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Invoice.objects.select_related('customer__user', 'payment', 'subscription__plan').all()
    serializer_class = InvoiceSerializer
    filterset_fields = ['status', 'customer']
    search_fields = ['invoice_number', 'customer__customer_code']

    def get_queryset(self):
        user = self.request.user
        if user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
            return self.queryset
        profile = getattr(user, 'customer_profile', None)
        if profile:
            return self.queryset.filter(customer=profile)
        return self.queryset.none()


class AdminDashboardStatsView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        total_customers = CustomerProfile.objects.count()
        active_subscriptions = Subscription.objects.filter(status=Subscription.Status.ACTIVE).count()
        total_stations = Station.objects.count()
        active_stations = Station.objects.filter(status=Station.Status.ACTIVE).count()

        total_batteries = Battery.objects.count()
        available_batteries = Battery.objects.filter(status__in=[Battery.Status.AVAILABLE, Battery.Status.AT_STATION]).count()
        assigned_batteries = Battery.objects.filter(status=Battery.Status.ASSIGNED).count()
        maintenance_batteries = Battery.objects.filter(status=Battery.Status.UNDER_MAINTENANCE).count()

        total_swaps = SwapTransaction.objects.count()
        total_revenue = Payment.objects.filter(status=Payment.Status.PAID).aggregate(total=Sum('amount_bdt'))['total'] or 0
        pending_payments = Payment.objects.filter(status=Payment.Status.PENDING).count()

        monthly_revenue = list(
            Payment.objects.filter(status=Payment.Status.PAID)
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(revenue=Sum('amount_bdt'))
            .order_by('month')
        )
        monthly_swaps = list(
            SwapTransaction.objects.annotate(month=TruncMonth('swap_time'))
            .values('month')
            .annotate(swaps=Count('id'))
            .order_by('month')
        )

        # Merge monthly data cleanly for Recharts
        chart_map = {}
        for row in monthly_revenue:
            label = row['month'].strftime('%b %Y') if row['month'] else 'N/A'
            chart_map.setdefault(label, {'month': label, 'revenue': 0, 'swaps': 0})
            chart_map[label]['revenue'] = float(row['revenue'] or 0)
        for row in monthly_swaps:
            label = row['month'].strftime('%b %Y') if row['month'] else 'N/A'
            chart_map.setdefault(label, {'month': label, 'revenue': 0, 'swaps': 0})
            chart_map[label]['swaps'] = row['swaps']

        battery_breakdown = list(Battery.objects.values('status').annotate(count=Count('id')))
        recent_swaps = SwapTransactionSerializer(
            SwapTransaction.objects.select_related('customer__user', 'station', 'issued_battery__model', 'returned_battery')[:6],
            many=True,
        ).data

        return Response({
            'kpis': {
                'total_customers': total_customers,
                'active_subscriptions': active_subscriptions,
                'total_stations': total_stations,
                'active_stations': active_stations,
                'total_batteries': total_batteries,
                'available_batteries': available_batteries,
                'assigned_batteries': assigned_batteries,
                'maintenance_batteries': maintenance_batteries,
                'total_swaps': total_swaps,
                'total_revenue_bdt': float(total_revenue),
                'pending_payments': pending_payments,
            },
            'monthly_trends': list(chart_map.values()),
            'battery_breakdown': battery_breakdown,
            'recent_swaps': recent_swaps,
        })


class CustomerDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, 'customer_profile', None)
        if not profile:
            return Response({'detail': 'Customer profile not found.'}, status=status.HTTP_404_NOT_FOUND)

        active_sub = profile.subscriptions.filter(status=Subscription.Status.ACTIVE).select_related('plan').first()
        active_card = profile.membership_cards.filter(status=MembershipCard.Status.ACTIVE).first() or profile.membership_cards.first()
        assigned_batteries = profile.assigned_batteries.select_related('model').all()
        recent_swaps = profile.swap_transactions.select_related('station', 'issued_battery__model', 'returned_battery')[:10]
        recent_payments = profile.payments.select_related('subscription__plan', 'invoice')[:10]
        unread_notifications = request.user.notifications.filter(is_read=False).count()

        return Response({
            'customer_code': profile.customer_code,
            'account_status': profile.account_status,
            'verification_status': profile.verification_status,
            'active_card': {
                'id': active_card.id,
                'card_number': active_card.card_number,
                'status': active_card.status,
                'issued_at': active_card.issued_at,
                'expires_at': active_card.expires_at,
            } if active_card else None,
            'active_subscription': {
                'id': active_sub.id,
                'plan_id': active_sub.plan_id,
                'plan_name': active_sub.plan.name,
                'price_bdt': float(active_sub.plan.price_bdt),
                'start_date': active_sub.start_date,
                'end_date': active_sub.end_date,
                'swaps_used': active_sub.swaps_used,
                'swap_limit': active_sub.plan.swap_limit,
                'status': active_sub.status,
            } if active_sub else None,
            'assigned_batteries': [
                {
                    'id': b.id,
                    'battery_code': b.battery_code,
                    'serial_number': b.serial_number,
                    'model_name': b.model.name,
                    'voltage': str(b.model.voltage),
                    'capacity_ah': str(b.model.capacity_ah),
                    'cycle_count': b.cycle_count,
                    'status': b.status,
                }
                for b in assigned_batteries
            ],
            'total_swaps': profile.swap_transactions.count(),
            'unread_notifications': unread_notifications,
            'recent_swaps': SwapTransactionSerializer(recent_swaps, many=True).data,
            'recent_payments': PaymentSerializer(recent_payments, many=True).data,
        })
