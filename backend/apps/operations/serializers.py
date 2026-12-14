from rest_framework import serializers
from .models import Invoice, Payment, SwapTransaction


class SwapTransactionSerializer(serializers.ModelSerializer):
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)
    customer_name = serializers.SerializerMethodField()
    station_name = serializers.CharField(source='station.name', read_only=True)
    station_code = serializers.CharField(source='station.code', read_only=True)
    returned_battery_code = serializers.CharField(source='returned_battery.battery_code', read_only=True)
    issued_battery_code = serializers.CharField(source='issued_battery.battery_code', read_only=True)
    issued_battery_model = serializers.CharField(source='issued_battery.model.name', read_only=True)
    processed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = SwapTransaction
        fields = [
            'id', 'transaction_code', 'customer', 'customer_code', 'customer_name',
            'station', 'station_name', 'station_code',
            'returned_battery', 'returned_battery_code',
            'issued_battery', 'issued_battery_code', 'issued_battery_model',
            'subscription', 'processed_by', 'processed_by_name',
            'status', 'notes', 'swap_time',
        ]
        read_only_fields = ['id', 'transaction_code', 'processed_by', 'swap_time']

    def get_customer_name(self, obj):
        return obj.customer.user.get_full_name() or obj.customer.user.username

    def get_processed_by_name(self, obj):
        if obj.processed_by:
            return obj.processed_by.get_full_name() or obj.processed_by.username
        return 'System'


class PaymentSerializer(serializers.ModelSerializer):
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)
    customer_name = serializers.SerializerMethodField()
    plan_name = serializers.CharField(source='subscription.plan.name', read_only=True)
    invoice_number = serializers.CharField(source='invoice.invoice_number', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'payment_reference', 'customer', 'customer_code', 'customer_name',
            'subscription', 'plan_name', 'amount_bdt', 'payment_method',
            'status', 'paid_at', 'recorded_by', 'notes', 'invoice_number', 'created_at',
        ]
        read_only_fields = ['id', 'payment_reference', 'recorded_by', 'created_at']

    def get_customer_name(self, obj):
        return obj.customer.user.get_full_name() or obj.customer.user.username


class InvoiceSerializer(serializers.ModelSerializer):
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)
    customer_name = serializers.SerializerMethodField()
    payment_reference = serializers.CharField(source='payment.payment_reference', read_only=True)
    payment_method = serializers.CharField(source='payment.payment_method', read_only=True)
    plan_name = serializers.CharField(source='subscription.plan.name', read_only=True)

    class Meta:
        model = Invoice
        fields = [
            'id', 'invoice_number', 'payment', 'payment_reference', 'payment_method',
            'customer', 'customer_code', 'customer_name', 'subscription', 'plan_name',
            'amount_bdt', 'tax_bdt', 'total_bdt', 'status', 'issued_at', 'due_date',
        ]
        read_only_fields = ['id', 'invoice_number', 'issued_at']

    def get_customer_name(self, obj):
        return obj.customer.user.get_full_name() or obj.customer.user.username
