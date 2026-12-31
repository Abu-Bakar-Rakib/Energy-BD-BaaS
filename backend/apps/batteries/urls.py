from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BatteryModelViewSet, BatteryViewSet, MaintenanceRecordViewSet

router = DefaultRouter()
router.register(r'battery-models', BatteryModelViewSet, basename='battery-model')
router.register(r'batteries', BatteryViewSet, basename='battery')
router.register(r'maintenance', MaintenanceRecordViewSet, basename='maintenance')

urlpatterns = [
    path('', include(router.urls)),
]
