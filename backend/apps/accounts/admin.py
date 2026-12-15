from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import AuditLog, CustomerProfile, MembershipCard, Notification, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'role', 'assigned_station', 'is_active', 'is_staff')
    list_filter = ('role', 'is_active', 'assigned_station')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'phone')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Energy BD Role & Station', {'fields': ('phone', 'role', 'assigned_station')}),
    )


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ('customer_code', 'user', 'city', 'vehicle_type', 'verification_status', 'account_status', 'created_at')
    list_filter = ('verification_status', 'account_status', 'city', 'vehicle_type')
    search_fields = ('customer_code', 'user__username', 'user__email', 'user__phone', 'nid_number')


@admin.register(MembershipCard)
class MembershipCardAdmin(admin.ModelAdmin):
    list_display = ('card_number', 'customer', 'status', 'issued_at', 'expires_at')
    list_filter = ('status',)
    search_fields = ('card_number', 'customer__customer_code')


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'notification_type', 'is_read', 'created_at')
    list_filter = ('notification_type', 'is_read')
    search_fields = ('title', 'message', 'user__username')


@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ('action', 'entity_type', 'entity_id', 'actor', 'ip_address', 'created_at')
    list_filter = ('entity_type', 'action')
    search_fields = ('action', 'entity_type', 'entity_id', 'actor__username')
    readonly_fields = ('actor', 'action', 'entity_type', 'entity_id', 'details', 'ip_address', 'created_at')
