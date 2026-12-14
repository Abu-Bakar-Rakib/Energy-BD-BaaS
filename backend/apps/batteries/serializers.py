from rest_framework import serializers
from .models import Battery, BatteryAssignment, BatteryModel, MaintenanceRecord


class BatteryModelSerializer(serializers.ModelSerializer):
    battery_count = serializers.SerializerMethodField()

    class Meta:
        model = BatteryModel
        fields = [
            'id', 'name', 'manufacturer', 'chemistry', 'voltage', 'capacity_ah',
            'capacity_kwh', 'weight_kg', 'cycle_life', 'compatible_vehicles',
            'description', 'battery_count', 'created_at',
        ]

    def get_battery_count(self, obj):
        return obj.batteries.count()


class BatterySerializer(serializers.ModelSerializer):
    model_name = serializers.CharField(source='model.name', read_only=True)
    voltage = serializers.DecimalField(source='model.voltage', max_digits=6, decimal_places=2, read_only=True)
    capacity_ah = serializers.DecimalField(source='model.capacity_ah', max_digits=7, decimal_places=2, read_only=True)
    capacity_kwh = serializers.DecimalField(source='model.capacity_kwh', max_digits=6, decimal_places=2, read_only=True)
    current_station_name = serializers.CharField(source='current_station.name', read_only=True)
    assigned_customer_code = serializers.CharField(source='assigned_customer.customer_code', read_only=True)
    assigned_customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Battery
        fields = [
            'id', 'battery_code', 'serial_number', 'model', 'model_name',
            'voltage', 'capacity_ah', 'capacity_kwh', 'status',
            'current_station', 'current_station_name',
            'assigned_customer', 'assigned_customer_code', 'assigned_customer_name',
            'cycle_count', 'condition_notes', 'last_maintenance_at',
            'purchased_at', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_assigned_customer_name(self, obj):
        if obj.assigned_customer:
            return obj.assigned_customer.user.get_full_name() or obj.assigned_customer.user.username
        return None


class BatteryAssignmentSerializer(serializers.ModelSerializer):
    battery_code = serializers.CharField(source='battery.battery_code', read_only=True)
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)
    station_name = serializers.CharField(source='station.name', read_only=True)
    assigned_by_name = serializers.SerializerMethodField()

    class Meta:
        model = BatteryAssignment
        fields = [
            'id', 'battery', 'battery_code', 'assignment_type',
            'customer', 'customer_code', 'station', 'station_name',
            'assigned_by', 'assigned_by_name', 'notes', 'created_at',
        ]

    def get_assigned_by_name(self, obj):
        if obj.assigned_by:
            return obj.assigned_by.get_full_name() or obj.assigned_by.username
        return None


class MaintenanceRecordSerializer(serializers.ModelSerializer):
    battery_code = serializers.CharField(source='battery.battery_code', read_only=True)
    station_name = serializers.CharField(source='station.name', read_only=True)
    performed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = MaintenanceRecord
        fields = [
            'id', 'battery', 'battery_code', 'station', 'station_name',
            'maintenance_type', 'description', 'cost_bdt', 'status',
            'performed_by', 'performed_by_name', 'started_at', 'completed_at',
        ]
        read_only_fields = ['id', 'started_at']

    def get_performed_by_name(self, obj):
        if obj.performed_by:
            return obj.performed_by.get_full_name() or obj.performed_by.username
        return None
