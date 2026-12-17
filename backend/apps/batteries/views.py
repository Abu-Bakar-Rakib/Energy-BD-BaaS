from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.accounts.models import CustomerProfile
from apps.accounts.permissions import IsOperationsOrSuperAdmin, IsStaffUser
from apps.accounts.utils import log_audit
from apps.stations.models import Station
from .models import Battery, BatteryAssignment, BatteryModel, MaintenanceRecord
from .serializers import (
    BatteryAssignmentSerializer,
    BatteryModelSerializer,
    BatterySerializer,
    MaintenanceRecordSerializer,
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
        if battery.current_station:
            BatteryAssignment.objects.create(
                battery=battery,
                assignment_type=BatteryAssignment.AssignmentType.TO_STATION,
                station=battery.current_station,
                assigned_by=self.request.user,
                notes='Initial station assignment',
            )
        log_audit(self.request.user, 'BATTERY_REGISTERED', 'Battery', battery.id, {'battery_code': battery.battery_code}, self.request)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    @transaction.atomic
    def assign_station(self, request, pk=None):
        battery = Battery.objects.select_for_update().get(pk=pk)
        station_id = request.data.get('station_id')
        station = Station.objects.filter(id=station_id).first()
        if not station:
            return Response({'detail': 'Station not found.'}, status=status.HTTP_404_NOT_FOUND)

        battery.current_station = station
        battery.assigned_customer = None
        battery.status = Battery.Status.AT_STATION
        battery.save()

        BatteryAssignment.objects.create(
            battery=battery,
            assignment_type=BatteryAssignment.AssignmentType.TO_STATION,
            station=station,
            assigned_by=request.user,
            notes=request.data.get('notes', ''),
        )
        log_audit(request.user, 'BATTERY_ASSIGNED_STATION', 'Battery', battery.id, {'station': station.code}, request)
        return Response(BatterySerializer(battery).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    @transaction.atomic
    def assign_customer(self, request, pk=None):
        battery = Battery.objects.select_for_update().get(pk=pk)
        if battery.status not in (Battery.Status.AVAILABLE, Battery.Status.AT_STATION):
            return Response(
                {'detail': f'Battery {battery.battery_code} is {battery.status} and cannot be assigned.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        customer_id = request.data.get('customer_id')
        customer = CustomerProfile.objects.filter(id=customer_id).first()
        if not customer:
            return Response({'detail': 'Customer not found.'}, status=status.HTTP_404_NOT_FOUND)
        if customer.verification_status != CustomerProfile.VerificationStatus.VERIFIED:
            return Response({'detail': 'Customer must be verified before assigning a battery.'}, status=status.HTTP_400_BAD_REQUEST)

        battery.assigned_customer = customer
        battery.current_station = None
        battery.status = Battery.Status.ASSIGNED
        battery.save()

        BatteryAssignment.objects.create(
            battery=battery,
            assignment_type=BatteryAssignment.AssignmentType.TO_CUSTOMER,
            customer=customer,
            assigned_by=request.user,
            notes=request.data.get('notes', ''),
        )
        log_audit(request.user, 'BATTERY_ASSIGNED_CUSTOMER', 'Battery', battery.id, {'customer': customer.customer_code}, request)
        return Response(BatterySerializer(battery).data)

    @action(detail=True, methods=['post'], permission_classes=[IsStaffUser])
    @transaction.atomic
    def send_maintenance(self, request, pk=None):
        battery = Battery.objects.select_for_update().get(pk=pk)
        maintenance_type = request.data.get('maintenance_type', 'Routine Inspection')
        description = request.data.get('description', 'Sent for maintenance check.')
        cost_bdt = request.data.get('cost_bdt', 0)

        battery.status = Battery.Status.UNDER_MAINTENANCE
        battery.assigned_customer = None
        battery.save()

        record = MaintenanceRecord.objects.create(
            battery=battery,
            station=battery.current_station,
            maintenance_type=maintenance_type,
            description=description,
            cost_bdt=cost_bdt,
            status=MaintenanceRecord.Status.OPEN,
            performed_by=request.user,
        )
        BatteryAssignment.objects.create(
            battery=battery,
            assignment_type=BatteryAssignment.AssignmentType.TO_MAINTENANCE,
            station=battery.current_station,
            assigned_by=request.user,
            notes=description,
        )
        log_audit(request.user, 'BATTERY_MAINTENANCE_OPENED', 'Battery', battery.id, {'record_id': record.id}, request)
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
    @transaction.atomic
    def complete(self, request, pk=None):
        record = self.get_object()
        record.status = MaintenanceRecord.Status.COMPLETED
        record.completed_at = timezone.now()
        if 'cost_bdt' in request.data:
            record.cost_bdt = request.data['cost_bdt']
        record.save()

        battery = Battery.objects.select_for_update().get(pk=record.battery_id)
        battery.last_maintenance_at = timezone.now()
        battery.status = Battery.Status.AT_STATION if battery.current_station else Battery.Status.AVAILABLE
        battery.save()

        log_audit(request.user, 'MAINTENANCE_COMPLETED', 'MaintenanceRecord', record.id, {'battery_code': battery.battery_code}, request)
        return Response(MaintenanceRecordSerializer(record).data)
