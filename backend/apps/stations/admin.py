from django.contrib import admin
from .models import Station


@admin.register(Station)
class StationAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'city', 'area', 'capacity', 'status', 'phone')
    list_filter = ('city', 'status')
    search_fields = ('code', 'name', 'address', 'area')
