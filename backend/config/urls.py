from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

admin.site.site_header = 'Energy BD Administration'
admin.site.site_title = 'Energy BD Admin Portal'
admin.site.index_title = 'Battery Sharing & Swapping Operations'
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.views import (
    AuditLogViewSet,
    CustomTokenObtainPairView,
    CustomerProfileViewSet,
    MembershipCardViewSet,
    MeView,
    NotificationViewSet,
    RegisterView,
    UserViewSet,
)
from apps.batteries.views import (
    BatteryModelViewSet,
    BatteryViewSet,
    MaintenanceRecordViewSet,
)
from apps.operations.views import (
    AdminDashboardStatsView,
    CustomerDashboardStatsView,
    InvoiceViewSet,
    PaymentViewSet,
    SwapTransactionViewSet,
)
from apps.stations.views import StationViewSet
from apps.subscriptions.views import SubscriptionPlanViewSet, SubscriptionViewSet

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='user')
router.register(r'customers', CustomerProfileViewSet, basename='customer')
router.register(r'membership-cards', MembershipCardViewSet, basename='membership-card')
router.register(r'notifications', NotificationViewSet, basename='notification')
router.register(r'audit-logs', AuditLogViewSet, basename='audit-log')
router.register(r'stations', StationViewSet, basename='station')
router.register(r'battery-models', BatteryModelViewSet, basename='battery-model')
router.register(r'batteries', BatteryViewSet, basename='battery')
router.register(r'maintenance', MaintenanceRecordViewSet, basename='maintenance')
router.register(r'plans', SubscriptionPlanViewSet, basename='subscription-plan')
router.register(r'subscriptions', SubscriptionViewSet, basename='subscription')
router.register(r'swaps', SwapTransactionViewSet, basename='swap')
router.register(r'payments', PaymentViewSet, basename='payment')
router.register(r'invoices', InvoiceViewSet, basename='invoice')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/auth/register/', RegisterView.as_view(), name='register'),
    path('api/auth/me/', MeView.as_view(), name='me'),
    path('api/dashboard/admin/', AdminDashboardStatsView.as_view(), name='admin-dashboard'),
    path('api/dashboard/customer/', CustomerDashboardStatsView.as_view(), name='customer-dashboard'),
    path('api/', include(router.urls)),
    # OpenAPI & Swagger Documentation
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
