from django.contrib import admin
from .models import Subscription, SubscriptionPlan


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    list_display = ('name', 'price_bdt', 'duration_days', 'swap_limit', 'is_popular', 'is_active')
    list_filter = ('is_active', 'is_popular')
    search_fields = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ('customer', 'plan', 'status', 'start_date', 'end_date', 'swaps_used', 'auto_renew')
    list_filter = ('status', 'plan', 'auto_renew')
    search_fields = ('customer__customer_code', 'customer__user__username', 'plan__name')
