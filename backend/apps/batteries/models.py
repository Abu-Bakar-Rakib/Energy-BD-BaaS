from django.conf import settings
from django.db import models


class BatteryModel(models.Model):
    name = models.CharField(max_length=120, unique=True)
    manufacturer = models.CharField(max_length=120, default='Energy BD Tech')
    chemistry = models.CharField(max_length=60, default='LiFePO4')
    voltage = models.DecimalField(max_digits=6, decimal_places=2, help_text='Nominal voltage (V)')
    capacity_ah = models.DecimalField(max_digits=7, decimal_places=2, help_text='Capacity in Ah')
    capacity_kwh = models.DecimalField(max_digits=6, decimal_places=2, help_text='Energy in kWh')
    weight_kg = models.DecimalField(max_digits=6, decimal_places=2, default=18.5)
    cycle_life = models.PositiveIntegerField(default=2500)
    compatible_vehicles = models.CharField(max_length=255, default='Electric Three-Wheeler, E-Rickshaw, Delivery EV')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.voltage}V {self.capacity_ah}Ah)'


class Battery(models.Model):
    class Status(models.TextChoices):
        AVAILABLE = 'AVAILABLE', 'Available'
        ASSIGNED = 'ASSIGNED', 'Assigned'
        AT_STATION = 'AT_STATION', 'At Station'
        UNDER_MAINTENANCE = 'UNDER_MAINTENANCE', 'Under Maintenance'
        INACTIVE = 'INACTIVE', 'Inactive'

    battery_code = models.CharField(max_length=40, unique=True, db_index=True)
    serial_number = models.CharField(max_length=80, unique=True, db_index=True)
    model = models.ForeignKey(BatteryModel, on_delete=models.PROTECT, related_name='batteries')
    status = models.CharField(max_length=25, choices=Status.choices, default=Status.AVAILABLE, db_index=True)
    current_station = models.ForeignKey(
        'stations.Station',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='batteries',
    )
    assigned_customer = models.ForeignKey(
        'accounts.CustomerProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='assigned_batteries',
    )
    cycle_count = models.PositiveIntegerField(default=0)
    condition_notes = models.TextField(blank=True)
    last_maintenance_at = models.DateTimeField(null=True, blank=True)
    purchased_at = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'Batteries'
        ordering = ['battery_code']
        indexes = [
            models.Index(fields=['status', 'current_station']),
            models.Index(fields=['model', 'status']),
        ]

    def __str__(self):
        return f'{self.battery_code} ({self.status})'


class BatteryAssignment(models.Model):
    class AssignmentType(models.TextChoices):
        TO_CUSTOMER = 'TO_CUSTOMER', 'Assigned to Customer'
        TO_STATION = 'TO_STATION', 'Transferred to Station'
        RETURN_FROM_CUSTOMER = 'RETURN_FROM_CUSTOMER', 'Returned from Customer'
        TO_MAINTENANCE = 'TO_MAINTENANCE', 'Sent to Maintenance'
        DECOMMISSIONED = 'DECOMMISSIONED', 'Decommissioned'

    battery = models.ForeignKey(Battery, on_delete=models.CASCADE, related_name='assignments')
    assignment_type = models.CharField(max_length=30, choices=AssignmentType.choices, db_index=True)
    customer = models.ForeignKey(
        'accounts.CustomerProfile',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='battery_assignments',
    )
    station = models.ForeignKey(
        'stations.Station',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='battery_assignments',
    )
    assigned_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='battery_assignments_made',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.battery.battery_code} -> {self.assignment_type}'


class MaintenanceRecord(models.Model):
    class Status(models.TextChoices):
        OPEN = 'OPEN', 'Open'
        IN_PROGRESS = 'IN_PROGRESS', 'In Progress'
        COMPLETED = 'COMPLETED', 'Completed'

    battery = models.ForeignKey(Battery, on_delete=models.CASCADE, related_name='maintenance_records')
    station = models.ForeignKey(
        'stations.Station',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='maintenance_records',
    )
    maintenance_type = models.CharField(max_length=100)
    description = models.TextField()
    cost_bdt = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.OPEN, db_index=True)
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='maintenance_performed',
    )
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-started_at']

    def __str__(self):
        return f'{self.battery.battery_code} - {self.maintenance_type} ({self.status})'
