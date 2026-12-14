from rest_framework import serializers
from .models import Station


class StationSerializer(serializers.ModelSerializer):
    available_batteries_count = serializers.SerializerMethodField()
    total_batteries_count = serializers.SerializerMethodField()
    total_swaps_count = serializers.SerializerMethodField()

    class Meta:
        model = Station
        fields = [
            'id', 'name', 'code', 'address', 'city', 'area', 'phone', 'email',
            'latitude', 'longitude', 'operating_hours', 'capacity', 'status',
            'available_batteries_count', 'total_batteries_count', 'total_swaps_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_available_batteries_count(self, obj):
        return obj.batteries.filter(status__in=['AVAILABLE', 'AT_STATION']).count()

    def get_total_batteries_count(self, obj):
        return obj.batteries.count()

    def get_total_swaps_count(self, obj):
        return obj.swap_transactions.count()
