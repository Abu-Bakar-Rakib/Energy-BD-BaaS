from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from .models import Invoice, Payment, SwapTransaction
from .serializers import InvoiceSerializer, PaymentSerializer, SwapTransactionSerializer
from .services import (
    build_admin_dashboard_stats,
    build_customer_dashboard_stats,
    build_revenue_report,
    record_payment_with_invoice,
    swap_battery,
)


class SwapTransactionViewSet(viewsets.ModelViewSet):
    http_method_names = ['get', 'post', 'head', 'options']
    queryset = SwapTransaction.objects.select_related(
        'customer__user', 'station', 'returned_battery', 'issued_battery__model', 'subscription__plan', 'processed_by'
    ).all()
    serializer_class = SwapTransactionSerializer
    filterset_fields = ['station', 'customer', 'status']
    search_fields = [
        'transaction_code',
        'customer__customer_code',
        'issued_battery__battery_code',
        'returned_battery__battery_code',
    ]

    def get_queryset(self):
        user = self.request.user
        if user.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
            return self.queryset
        if user.role == 'STATION_OPERATOR':
            if user.assigned_station_id:
                return self.queryset.filter(station_id=user.assigned_station_id)
            return self.queryset.none()
        profile = getattr(user, 'customer_profile', None)
        if profile:
            return self.queryset.filter(customer=profile)
        return self.queryset.none()

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.IsAuthenticated()]
        return [IsStaffUser()]

    def create(self, request, *args, **kwargs):
        swap = swap_battery(
            customer_id=request.data.get('customer'),
            station_id=request.data.get('station'),
            issued_battery_id=request.data.get('issued_battery'),
            actor=request.user,
            returned_battery_id=request.data.get('returned_battery'),
            notes=request.data.get('notes', ''),
            request=request,
        )
        return Response(SwapTransactionSerializer(swap).data, status=status.HTTP_201_CREATED)


class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('customer__user', 'subscription__plan', 'invoice').all()
    serializer_class = PaymentSerializer
    filterset_fields = ['status', 'payment_method', 'customer']
    search_fields = [
        'payment_reference',
        'customer__customer_code',
        'customer__user__first_name',
        'customer__user__last_name',
    ]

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

    def perform_create(self, serializer):
        record_payment_with_invoice(serializer, self.request.user, request=self.request)

    @action(detail=False, methods=['get'], permission_classes=[IsOperationsOrSuperAdmin])
    def revenue_report(self, request):
        return Response(build_revenue_report())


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
        return Response(build_admin_dashboard_stats())


class CustomerDashboardStatsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(build_customer_dashboard_stats(request.user))
