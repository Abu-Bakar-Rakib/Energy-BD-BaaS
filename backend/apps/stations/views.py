from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from apps.accounts.utils import log_audit
from .models import Station
from .serializers import StationSerializer


class StationViewSet(viewsets.ModelViewSet):
    queryset = Station.objects.all()
    serializer_class = StationSerializer
    filterset_fields = ['city', 'status']
    search_fields = ['name', 'code', 'address', 'city', 'area']
    ordering_fields = ['name', 'city', 'created_at']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        if self.action == 'inventory':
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
        batteries = station.batteries.select_related('model').all()
        data = [
            {
                'id': b.id,
                'battery_code': b.battery_code,
                'serial_number': b.serial_number,
                'model_id': b.model_id,
                'model_name': b.model.name,
                'voltage': str(b.model.voltage),
                'capacity_ah': str(b.model.capacity_ah),
                'status': b.status,
                'cycle_count': b.cycle_count,
            }
            for b in batteries
        ]
        return Response({'station_id': station.id, 'station_name': station.name, 'batteries': data})

    @action(detail=True, methods=['get'], permission_classes=[IsStaffUser])
    def transactions(self, request, pk=None):
        station = self.get_object()
        swaps = station.swap_transactions.select_related(
            'customer__user', 'returned_battery', 'issued_battery', 'processed_by'
        )[:50]
        data = [
            {
                'id': s.id,
                'transaction_code': s.transaction_code,
                'customer_code': s.customer.customer_code,
                'customer_name': s.customer.user.get_full_name() or s.customer.user.username,
                'returned_battery_code': s.returned_battery.battery_code if s.returned_battery else None,
                'issued_battery_code': s.issued_battery.battery_code,
                'status': s.status,
                'swap_time': s.swap_time,
            }
            for s in swaps
        ]
        return Response(data)
