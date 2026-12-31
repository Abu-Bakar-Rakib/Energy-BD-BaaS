from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from .models import Battery, BatteryModel, MaintenanceRecord
from .serializers import (
    BatteryAssignmentSerializer,
    BatteryModelSerializer,
    BatterySerializer,
    MaintenanceRecordSerializer,
)
from .services import (
    assign_battery_to_customer,
    assign_battery_to_station,
    complete_maintenance_record,
    record_initial_battery_assignment,
    send_battery_to_maintenance,
)


class BatteryModelViewSet(viewsets.ModelViewSet):
    queryset = BatteryModel.objects.all()
    serializer_class = BatteryModelSerializer
    search_fields = ['name', 'manufacturer', 'chemistry']

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [permissions.AllowAny()]
        return [IsOperationsOrSuperAdmin()]


class BatteryViewSet(viewsets.ModelViewSet):
    queryset = Battery.objects.select_related('model', 'current_station', 'assigned_customer__user').all()
    serializer_class = BatterySerializer
    permission_classes = [IsStaffUser]
    filterset_fields = ['status', 'model', 'current_station', 'assigned_customer']
    search_fields = ['battery_code', 'serial_number', 'model__name']
    ordering_fields = ['battery_code', 'cycle_count', 'created_at']

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsOperationsOrSuperAdmin()]
        return super().get_permissions()

    def perform_create(self, serializer):
        battery = serializer.save()
        record_initial_battery_assignment(battery, self.request.user, self.request)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def assign_station(self, request, pk=None):
        battery = assign_battery_to_station(
            pk,
            request.data.get('station_id'),
            request.user,
            notes=request.data.get('notes', ''),
            request=request,
        )
        return Response(BatterySerializer(battery).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def assign_customer(self, request, pk=None):
        battery = assign_battery_to_customer(
            pk,
            request.data.get('customer_id'),
            request.user,
            notes=request.data.get('notes', ''),
            request=request,
        )
        return Response(BatterySerializer(battery).data)

    @action(detail=True, methods=['post'], permission_classes=[IsStaffUser])
    def send_maintenance(self, request, pk=None):
        record = send_battery_to_maintenance(
            pk,
            request.user,
            maintenance_type=request.data.get('maintenance_type', 'Routine Inspection'),
            description=request.data.get('description', 'Sent for maintenance check.'),
            cost_bdt=request.data.get('cost_bdt', 0),
            request=request,
        )
        return Response(MaintenanceRecordSerializer(record).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        battery = self.get_object()
        assignments = battery.assignments.select_related('customer', 'station', 'assigned_by').all()[:50]
        maintenance = battery.maintenance_records.select_related('station', 'performed_by').all()[:50]
        return Response({
            'assignments': BatteryAssignmentSerializer(assignments, many=True).data,
            'maintenance': MaintenanceRecordSerializer(maintenance, many=True).data,
        })


class MaintenanceRecordViewSet(viewsets.ModelViewSet):
    queryset = MaintenanceRecord.objects.select_related('battery', 'station', 'performed_by').all()
    serializer_class = MaintenanceRecordSerializer
    permission_classes = [IsStaffUser]
    filterset_fields = ['status', 'battery', 'station']
    search_fields = ['battery__battery_code', 'maintenance_type', 'description']

    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        record = complete_maintenance_record(
            self.get_object(),
            request.user,
            cost_bdt=request.data.get('cost_bdt'),
            request=request,
        )
        return Response(MaintenanceRecordSerializer(record).data)
