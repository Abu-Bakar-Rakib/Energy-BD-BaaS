from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsOperationsOrSuperAdmin
from apps.operations.models import Payment
from .models import Subscription, SubscriptionPlan
from .serializers import SubscriptionPlanSerializer, SubscriptionSerializer
from .services import cancel_subscription, renew_subscription, subscribe_customer_to_plan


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
    search_fields = [
        'customer__customer_code',
        'customer__user__first_name',
        'customer__user__last_name',
        'plan__name',
    ]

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
    def subscribe(self, request):
        subscription = subscribe_customer_to_plan(
            request.user,
            request.data.get('plan_id'),
            request.data.get('payment_method', Payment.Method.BKASH),
            auto_renew=bool(request.data.get('auto_renew', False)),
            customer_id=request.data.get('customer_id'),
            request=request,
        )
        return Response(SubscriptionSerializer(subscription).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def renew(self, request, pk=None):
        sub = renew_subscription(
            self.get_object(),
            request.user,
            request.data.get('payment_method', Payment.Method.BKASH),
            request=request,
        )
        return Response(SubscriptionSerializer(sub).data)

    @action(detail=True, methods=['post'])
    def cancel_mine(self, request, pk=None):
        sub = cancel_subscription(self.get_object(), request.user, request=request)
        return Response(SubscriptionSerializer(sub).data)
