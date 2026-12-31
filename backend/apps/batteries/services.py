from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from apps.accounts.models import CustomerProfile
from apps.accounts.utils import log_audit
from apps.stations.models import Station
from .models import Battery, BatteryAssignment, MaintenanceRecord


def record_initial_battery_assignment(battery, actor, request=None):
    if battery.current_station:
        BatteryAssignment.objects.create(
            battery=battery,
            assignment_type=BatteryAssignment.AssignmentType.TO_STATION,
            station=battery.current_station,
            assigned_by=actor,
            notes='Initial station assignment',
        )
    log_audit(actor, 'BATTERY_REGISTERED', 'Battery', battery.id, {'battery_code': battery.battery_code}, request)


@transaction.atomic
def assign_battery_to_station(battery_id, station_id, actor, notes='', request=None):
    battery = Battery.objects.select_for_update().get(pk=battery_id)
    station = Station.objects.filter(id=station_id).first()
    if not station:
        raise NotFound('Station not found.')

    battery.current_station = station
    battery.assigned_customer = None
    battery.status = Battery.Status.AT_STATION
    battery.save()

    BatteryAssignment.objects.create(
        battery=battery,
        assignment_type=BatteryAssignment.AssignmentType.TO_STATION,
        station=station,
        assigned_by=actor,
        notes=notes,
    )
    log_audit(actor, 'BATTERY_ASSIGNED_STATION', 'Battery', battery.id, {'station': station.code}, request)
    return battery


@transaction.atomic
def assign_battery_to_customer(battery_id, customer_id, actor, notes='', request=None):
    battery = Battery.objects.select_for_update().get(pk=battery_id)
    if battery.status not in (Battery.Status.AVAILABLE, Battery.Status.AT_STATION):
        raise ValidationError({'detail': f'Battery {battery.battery_code} is {battery.status} and cannot be assigned.'})

    customer = CustomerProfile.objects.filter(id=customer_id).first()
    if not customer:
        raise NotFound('Customer not found.')
    if customer.verification_status != CustomerProfile.VerificationStatus.VERIFIED:
        raise ValidationError({'detail': 'Customer must be verified before assigning a battery.'})

    battery.assigned_customer = customer
    battery.current_station = None
    battery.status = Battery.Status.ASSIGNED
    battery.save()

    BatteryAssignment.objects.create(
        battery=battery,
        assignment_type=BatteryAssignment.AssignmentType.TO_CUSTOMER,
        customer=customer,
        assigned_by=actor,
        notes=notes,
    )
    log_audit(actor, 'BATTERY_ASSIGNED_CUSTOMER', 'Battery', battery.id, {'customer': customer.customer_code}, request)
    return battery


@transaction.atomic
def send_battery_to_maintenance(
    battery_id,
    actor,
    maintenance_type='Routine Inspection',
    description='Sent for maintenance check.',
    cost_bdt=0,
    request=None,
):
    battery = Battery.objects.select_for_update().get(pk=battery_id)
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
        performed_by=actor,
    )
    BatteryAssignment.objects.create(
        battery=battery,
        assignment_type=BatteryAssignment.AssignmentType.TO_MAINTENANCE,
        station=battery.current_station,
        assigned_by=actor,
        notes=description,
    )
    log_audit(actor, 'BATTERY_MAINTENANCE_OPENED', 'Battery', battery.id, {'record_id': record.id}, request)
    return record


@transaction.atomic
def complete_maintenance_record(record, actor, cost_bdt=None, request=None):
    record.status = MaintenanceRecord.Status.COMPLETED
    record.completed_at = timezone.now()
    if cost_bdt is not None:
        record.cost_bdt = cost_bdt
    record.save()

    battery = Battery.objects.select_for_update().get(pk=record.battery_id)
    battery.last_maintenance_at = timezone.now()
    battery.status = Battery.Status.AT_STATION if battery.current_station else Battery.Status.AVAILABLE
    battery.save()

    log_audit(actor, 'MAINTENANCE_COMPLETED', 'MaintenanceRecord', record.id, {'battery_code': battery.battery_code}, request)
    return record
