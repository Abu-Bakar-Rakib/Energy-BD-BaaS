from datetime import timedelta
from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.models import CustomerProfile, Notification
from apps.accounts.permissions import IsOperationsOrSuperAdmin
from apps.accounts.utils import log_audit, notify_user
from apps.operations.models import Invoice, Payment
from .models import Subscription, SubscriptionPlan
from .serializers import SubscriptionPlanSerializer, SubscriptionSerializer


class SubscriptionPlanViewSet(viewsets.ModelViewSet):
    queryset = SubscriptionPlan.objects.prefetch_related('compatible_battery_models').all()
    serializer_class = SubscriptionPlanSerializer
    filterset_fields = ['is_active', 'is_popular']
    search_fields = ['name', 'description']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [IsOperationsOrSuperAdmin()]

    def get_queryset(self):
        qs = super().get_queryset()
        if self.request.user.is_authenticated and self.request.user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
            return qs
        return qs.filter(is_active=True)


class SubscriptionViewSet(viewsets.ModelViewSet):
    queryset = Subscription.objects.select_related('customer__user', 'plan').all()
    serializer_class = SubscriptionSerializer
    filterset_fields = ['status', 'plan', 'customer']
    search_fields = ['customer__customer_code', 'customer__user__first_name', 'customer__user__last_name', 'plan__name']

    def get_queryset(self):
        user = self.request.user
        if user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'):
            return self.queryset
        profile = getattr(user, 'customer_profile', None)
        if profile:
            return self.queryset.filter(customer=profile)
        return self.queryset.none()

    def get_permissions(self):
        if self.action in ('list', 'retrieve', 'subscribe', 'renew', 'cancel_mine'):
            return [permissions.IsAuthenticated()]
        return [IsOperationsOrSuperAdmin()]

    @action(detail=False, methods=['post'])
    @transaction.atomic
    def subscribe(self, request):
        profile = getattr(request.user, 'customer_profile', None)
        if not profile:
            customer_id = request.data.get('customer_id')
            if customer_id and request.user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
                profile = CustomerProfile.objects.filter(id=customer_id).first()
        if not profile:
            return Response({'detail': 'Customer profile not found.'}, status=status.HTTP_400_BAD_REQUEST)

        plan_id = request.data.get('plan_id')
        plan = SubscriptionPlan.objects.filter(id=plan_id, is_active=True).first()
        if not plan:
            return Response({'detail': 'Active subscription plan not found.'}, status=status.HTTP_404_NOT_FOUND)

        payment_method = request.data.get('payment_method', Payment.Method.BKASH)
        today = timezone.now().date()

        # Mark existing active subscriptions as expired/replaced
        Subscription.objects.filter(customer=profile, status=Subscription.Status.ACTIVE).update(
            status=Subscription.Status.EXPIRED
        )

        subscription = Subscription.objects.create(
            customer=profile,
            plan=plan,
            status=Subscription.Status.ACTIVE,
            start_date=today,
            end_date=today + timedelta(days=plan.duration_days),
            swaps_used=0,
            auto_renew=bool(request.data.get('auto_renew', False)),
        )

        payment = Payment.objects.create(
            customer=profile,
            subscription=subscription,
            amount_bdt=plan.price_bdt,
            payment_method=payment_method,
            status=Payment.Status.PAID,
            paid_at=timezone.now(),
            recorded_by=request.user,
            notes=f'Subscription to {plan.name}',
        )

        Invoice.objects.create(
            payment=payment,
            customer=profile,
            subscription=subscription,
            amount_bdt=plan.price_bdt,
            tax_bdt=0,
            total_bdt=plan.price_bdt,
            status=Invoice.Status.PAID,
            due_date=today,
        )

        log_audit(request.user, 'SUBSCRIPTION_CREATED', 'Subscription', subscription.id, {'plan': plan.name}, request)
        notify_user(
            profile.user,
            'Subscription Activated',
            f'Your {plan.name} subscription is active until {subscription.end_date}.',
            Notification.Type.SUBSCRIPTION,
        )
        return Response(SubscriptionSerializer(subscription).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    @transaction.atomic
    def renew(self, request, pk=None):
        sub = self.get_object()
        if request.user.role == 'CUSTOMER' and sub.customer.user_id != request.user.id:
            return Response({'detail': 'Not permitted.'}, status=status.HTTP_403_FORBIDDEN)

        today = timezone.now().date()
        base_date = max(today, sub.end_date) if sub.status == Subscription.Status.ACTIVE else today
        sub.status = Subscription.Status.ACTIVE
        sub.start_date = today if sub.status != Subscription.Status.ACTIVE else sub.start_date
        sub.end_date = base_date + timedelta(days=sub.plan.duration_days)
        sub.swaps_used = 0
        sub.save()

        payment_method = request.data.get('payment_method', Payment.Method.BKASH)
        payment = Payment.objects.create(
            customer=sub.customer,
            subscription=sub,
            amount_bdt=sub.plan.price_bdt,
            payment_method=payment_method,
            status=Payment.Status.PAID,
            paid_at=timezone.now(),
            recorded_by=request.user,
            notes=f'Renewal of {sub.plan.name}',
        )
        Invoice.objects.create(
            payment=payment,
            customer=sub.customer,
            subscription=sub,
            amount_bdt=sub.plan.price_bdt,
            tax_bdt=0,
            total_bdt=sub.plan.price_bdt,
            status=Invoice.Status.PAID,
            due_date=today,
        )

        log_audit(request.user, 'SUBSCRIPTION_RENEWED', 'Subscription', sub.id, {'plan': sub.plan.name}, request)
        notify_user(
            sub.customer.user,
            'Subscription Renewed',
            f'Your {sub.plan.name} subscription has been renewed until {sub.end_date}.',
            Notification.Type.SUBSCRIPTION,
        )
        return Response(SubscriptionSerializer(sub).data)

    @action(detail=True, methods=['post'])
    def cancel_mine(self, request, pk=None):
        sub = self.get_object()
        if request.user.role == 'CUSTOMER' and sub.customer.user_id != request.user.id:
            return Response({'detail': 'Not permitted.'}, status=status.HTTP_403_FORBIDDEN)
        sub.status = Subscription.Status.CANCELLED
        sub.auto_renew = False
        sub.save(update_fields=['status', 'auto_renew', 'updated_at'])
        log_audit(request.user, 'SUBSCRIPTION_CANCELLED', 'Subscription', sub.id, {}, request)
        return Response(SubscriptionSerializer(sub).data)
