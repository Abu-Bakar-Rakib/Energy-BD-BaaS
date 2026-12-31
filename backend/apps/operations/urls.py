from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminDashboardStatsView,
    CustomerDashboardStatsView,
    InvoiceViewSet,
    PaymentViewSet,
    SwapTransactionViewSet,
)

router = DefaultRouter()
router.register(r'swaps', SwapTransactionViewSet, basename='swap')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'invoices', InvoiceViewSet, basename='invoice')

urlpatterns = [
    path('dashboard/admin/', AdminDashboardStatsView.as_view(), name='admin-dashboard'),
    path('dashboard/customer/', CustomerDashboardStatsView.as_view(), name='customer-dashboard'),
    path('', include(router.urls)),
]
