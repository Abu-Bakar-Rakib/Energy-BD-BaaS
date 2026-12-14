from django.contrib import admin
from .models import Invoice, Payment, SwapTransaction


@admin.register(SwapTransaction)
class SwapTransactionAdmin(admin.ModelAdmin):
    list_display = ('transaction_code', 'customer', 'station', 'returned_battery', 'issued_battery', 'status', 'swap_time')
    list_filter = ('status', 'station')
    search_fields = ('transaction_code', 'customer__customer_code', 'issued_battery__battery_code', 'returned_battery__battery_code')


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('payment_reference', 'customer', 'amount_bdt', 'payment_method', 'status', 'paid_at', 'created_at')
    list_filter = ('status', 'payment_method')
    search_fields = ('payment_reference', 'customer__customer_code')


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    list_display = ('invoice_number', 'customer', 'total_bdt', 'status', 'issued_at', 'due_date')
    list_filter = ('status',)
    search_fields = ('invoice_number', 'customer__customer_code')
