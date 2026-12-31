from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from apps.accounts.utils import log_audit
from .models import Station
from .serializers import StationSerializer
from .services import get_station_inventory, get_station_transactions


class StationViewSet(viewsets.ModelViewSet):
    queryset = Station.objects.all()
    serializer_class = StationSerializer
    filterset_fields = ['city', 'status']
    search_fields = ['name', 'code', 'address', 'city', 'area']
    ordering_fields = ['name', 'city', 'created_at']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        if self.action in ('inventory', 'transactions'):
            return [IsStaffUser()]
        return [IsOperationsOrSuperAdmin()]

    def perform_create(self, serializer):
        station = serializer.save()
        log_audit(self.request.user, 'STATION_CREATED', 'Station', station.id, {'code': station.code}, self.request)

    def perform_update(self, serializer):
        station = serializer.save()
        log_audit(self.request.user, 'STATION_UPDATED', 'Station', station.id, {'code': station.code}, self.request)

    def perform_destroy(self, instance):
        log_audit(self.request.user, 'STATION_DELETED', 'Station', instance.id, {'code': instance.code}, self.request)
        instance.delete()

    @action(detail=True, methods=['get'], permission_classes=[IsStaffUser])
    def inventory(self, request, pk=None):
        station = self.get_object()
        return Response(get_station_inventory(station))

    @action(detail=True, methods=['get'], permission_classes=[IsStaffUser])
    def transactions(self, request, pk=None):
        station = self.get_object()
        return Response(get_station_transactions(station))
