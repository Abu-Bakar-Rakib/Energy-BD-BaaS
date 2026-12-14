from django.contrib import admin
from .models import Battery, BatteryAssignment, BatteryModel, MaintenanceRecord


@admin.register(BatteryModel)
class BatteryModelAdmin(admin.ModelAdmin):
    list_display = ('name', 'chemistry', 'voltage', 'capacity_ah', 'capacity_kwh', 'cycle_life')
    search_fields = ('name', 'manufacturer', 'chemistry')


@admin.register(Battery)
class BatteryAdmin(admin.ModelAdmin):
    list_display = ('battery_code', 'serial_number', 'model', 'status', 'current_station', 'assigned_customer', 'cycle_count')
    list_filter = ('status', 'model', 'current_station')
    search_fields = ('battery_code', 'serial_number', 'assigned_customer__customer_code')


@admin.register(BatteryAssignment)
class BatteryAssignmentAdmin(admin.ModelAdmin):
    list_display = ('battery', 'assignment_type', 'customer', 'station', 'assigned_by', 'created_at')
    list_filter = ('assignment_type',)
    search_fields = ('battery__battery_code', 'customer__customer_code', 'station__code')


@admin.register(MaintenanceRecord)
class MaintenanceRecordAdmin(admin.ModelAdmin):
    list_display = ('battery', 'maintenance_type', 'status', 'cost_bdt', 'station', 'started_at', 'completed_at')
    list_filter = ('status', 'station')
    search_fields = ('battery__battery_code', 'maintenance_type', 'description')
