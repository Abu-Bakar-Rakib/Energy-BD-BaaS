from rest_framework import serializers
from apps.batteries.serializers import BatteryModelSerializer
from .models import Subscription, SubscriptionPlan


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    compatible_models_detail = BatteryModelSerializer(source='compatible_battery_models', many=True, read_only=True)
    active_subscribers_count = serializers.SerializerMethodField()

    class Meta:
        model = SubscriptionPlan
        fields = [
            'id', 'name', 'slug', 'description', 'price_bdt', 'duration_days',
            'swap_limit', 'compatible_battery_models', 'compatible_models_detail',
            'features', 'is_popular', 'is_active', 'active_subscribers_count',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_active_subscribers_count(self, obj):
        return obj.subscriptions.filter(status=Subscription.Status.ACTIVE).count()


class SubscriptionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source='plan.name', read_only=True)
    plan_price_bdt = serializers.DecimalField(source='plan.price_bdt', max_digits=10, decimal_places=2, read_only=True)
    swap_limit = serializers.IntegerField(source='plan.swap_limit', read_only=True)
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)
    customer_name = serializers.SerializerMethodField()

    class Meta:
        model = Subscription
        fields = [
            'id', 'customer', 'customer_code', 'customer_name',
            'plan', 'plan_name', 'plan_price_bdt', 'swap_limit',
            'status', 'start_date', 'end_date', 'swaps_used',
            'auto_renew', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_customer_name(self, obj):
        return obj.customer.user.get_full_name() or obj.customer.user.username
