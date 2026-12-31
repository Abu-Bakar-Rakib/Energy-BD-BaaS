from django.db import transaction
from django.db.models import Count, Sum
from django.db.models.functions import TruncMonth
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from apps.accounts.models import CustomerProfile, MembershipCard, Notification
from apps.accounts.utils import log_audit, notify_user
from apps.batteries.models import Battery, BatteryAssignment
from apps.stations.models import Station
from apps.subscriptions.models import Subscription
from .models import Invoice, Payment, SwapTransaction
from .serializers import PaymentSerializer, SwapTransactionSerializer


@transaction.atomic
def swap_battery(customer_id, station_id, issued_battery_id, actor, returned_battery_id=None, notes='', request=None):
    customer = CustomerProfile.objects.select_related('user').filter(id=customer_id).first()
    if not customer:
        raise NotFound('Customer profile not found.')
    if customer.account_status != CustomerProfile.AccountStatus.ACTIVE:
        raise ValidationError({'detail': f'Customer account is {customer.account_status} and cannot swap batteries.'})
    if customer.verification_status != CustomerProfile.VerificationStatus.VERIFIED:
        raise ValidationError({'detail': 'Customer account is pending admin verification and cannot swap batteries yet.'})
    if not customer.membership_cards.filter(status=MembershipCard.Status.ACTIVE).exists():
        raise ValidationError({'detail': 'Customer does not have an active Energy BD membership card.'})

    station = Station.objects.filter(id=station_id).first()
    if not station:
        raise NotFound('Swapping station not found.')
    if station.status != Station.Status.ACTIVE:
        raise ValidationError({'detail': f'Station {station.name} is currently {station.status}.'})

    if actor.role == 'STATION_OPERATOR' and actor.assigned_station_id and actor.assigned_station_id != station.id:
        raise PermissionDenied('Station operators can only record swaps at their assigned station.')

    today = timezone.now().date()
    active_sub = (
        Subscription.objects.select_for_update()
        .select_related('plan')
        .filter(customer=customer, status=Subscription.Status.ACTIVE, end_date__gte=today)
        .first()
    )
    if not active_sub:
        raise ValidationError({'detail': 'No active or valid subscription found. Please renew the BDT monthly plan first.'})

    if active_sub.plan.swap_limit is not None and active_sub.swaps_used >= active_sub.plan.swap_limit:
        raise ValidationError({'detail': 'Swap limit reached for the current monthly subscription.'})

    issued_battery = Battery.objects.select_for_update().select_related('model').filter(id=issued_battery_id).first()
    if not issued_battery:
        raise NotFound('Issued battery not found.')
    if issued_battery.status not in (Battery.Status.AVAILABLE, Battery.Status.AT_STATION):
        raise ValidationError({'detail': f'Battery {issued_battery.battery_code} is {issued_battery.status} and unavailable.'})
    if issued_battery.current_station_id and issued_battery.current_station_id != station.id:
        raise ValidationError(
            {'detail': f'Battery {issued_battery.battery_code} is located at {issued_battery.current_station.name}.'}
        )

    compatible_ids = list(active_sub.plan.compatible_battery_models.values_list('id', flat=True))
    if compatible_ids and issued_battery.model_id not in compatible_ids:
        raise ValidationError(
            {'detail': f'Battery model {issued_battery.model.name} does not match the {active_sub.plan.name} plan.'}
        )

    returned_battery = None
    if returned_battery_id:
        returned_battery = Battery.objects.select_for_update().filter(id=returned_battery_id).first()
        if not returned_battery:
            raise NotFound('Returned battery not found.')
        if returned_battery.id == issued_battery.id:
            raise ValidationError({'detail': 'Returned battery and issued battery cannot be the same pack.'})
        if returned_battery.assigned_customer_id != customer.id:
            raise ValidationError(
                {'detail': f'Battery {returned_battery.battery_code} is not currently assigned to this driver.'}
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
            assigned_by=actor,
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
        assigned_by=actor,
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
        processed_by=actor,
        status=SwapTransaction.Status.COMPLETED,
        notes=notes,
    )

    log_audit(
        actor,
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
    return swap


@transaction.atomic
def record_payment_with_invoice(serializer, actor, request=None):
    paid_status = serializer.validated_data.get('status', Payment.Status.PAID)
    payment = serializer.save(
        recorded_by=actor,
        paid_at=timezone.now() if paid_status == Payment.Status.PAID else None,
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
    log_audit(actor, 'PAYMENT_RECORDED', 'Payment', payment.id, {'ref': payment.payment_reference}, request)
    return payment


def build_revenue_report():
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
    return {
        'total_revenue_bdt': total_revenue,
        'by_method': by_method,
        'by_status': by_status,
        'monthly': monthly,
    }


def build_admin_dashboard_stats():
    total_revenue = Payment.objects.filter(status=Payment.Status.PAID).aggregate(total=Sum('amount_bdt'))['total'] or 0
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

    chart_map = {}
    for row in monthly_revenue:
        label = row['month'].strftime('%b %Y') if row['month'] else 'N/A'
        chart_map.setdefault(label, {'month': label, 'revenue': 0, 'swaps': 0})
        chart_map[label]['revenue'] = float(row['revenue'] or 0)
    for row in monthly_swaps:
        label = row['month'].strftime('%b %Y') if row['month'] else 'N/A'
        chart_map.setdefault(label, {'month': label, 'revenue': 0, 'swaps': 0})
        chart_map[label]['swaps'] = row['swaps']

    recent_swaps = SwapTransactionSerializer(
        SwapTransaction.objects.select_related('customer__user', 'station', 'issued_battery__model', 'returned_battery')[:6],
        many=True,
    ).data

    return {
        'kpis': {
            'total_customers': CustomerProfile.objects.count(),
            'active_subscriptions': Subscription.objects.filter(status=Subscription.Status.ACTIVE).count(),
            'total_stations': Station.objects.count(),
            'active_stations': Station.objects.filter(status=Station.Status.ACTIVE).count(),
            'total_batteries': Battery.objects.count(),
            'available_batteries': Battery.objects.filter(status__in=[Battery.Status.AVAILABLE, Battery.Status.AT_STATION]).count(),
            'assigned_batteries': Battery.objects.filter(status=Battery.Status.ASSIGNED).count(),
            'maintenance_batteries': Battery.objects.filter(status=Battery.Status.UNDER_MAINTENANCE).count(),
            'total_swaps': SwapTransaction.objects.count(),
            'total_revenue_bdt': float(total_revenue),
            'pending_payments': Payment.objects.filter(status=Payment.Status.PENDING).count(),
        },
        'monthly_trends': list(chart_map.values()),
        'battery_breakdown': list(Battery.objects.values('status').annotate(count=Count('id'))),
        'recent_swaps': recent_swaps,
    }


def build_customer_dashboard_stats(user):
    profile = getattr(user, 'customer_profile', None)
    if not profile:
        raise NotFound('Customer profile not found.')

    active_sub = profile.subscriptions.filter(status=Subscription.Status.ACTIVE).select_related('plan').first()
    active_card = profile.membership_cards.filter(status=MembershipCard.Status.ACTIVE).first() or profile.membership_cards.first()
    assigned_batteries = profile.assigned_batteries.select_related('model').all()
    recent_swaps = profile.swap_transactions.select_related('station', 'issued_battery__model', 'returned_battery')[:10]
    recent_payments = profile.payments.select_related('subscription__plan', 'invoice')[:10]
    today = timezone.now().date()

    return {
        'customer_code': profile.customer_code,
        'city': profile.city,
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
            'days_left': (active_sub.end_date - today).days,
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
        'unread_notifications': user.notifications.filter(is_read=False).count(),
        'recent_swaps': SwapTransactionSerializer(recent_swaps, many=True).data,
        'recent_payments': PaymentSerializer(recent_payments, many=True).data,
    }
