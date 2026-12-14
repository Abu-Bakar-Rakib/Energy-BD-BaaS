from django.db import models


class Station(models.Model):
    class Status(models.TextChoices):
        ACTIVE = 'ACTIVE', 'Active'
        MAINTENANCE = 'MAINTENANCE', 'Under Maintenance'
        INACTIVE = 'INACTIVE', 'Inactive'

    name = models.CharField(max_length=150)
    code = models.CharField(max_length=30, unique=True, db_index=True)
    address = models.TextField()
    city = models.CharField(max_length=80, default='Dhaka', db_index=True)
    area = models.CharField(max_length=100, blank=True)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    operating_hours = models.CharField(max_length=120, default='06:00 AM - 11:00 PM')
    capacity = models.PositiveIntegerField(default=20, help_text='Maximum battery storage slots')
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.ACTIVE, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']
        indexes = [
            models.Index(fields=['city', 'status']),
        ]

    def __str__(self):
        return f'{self.name} ({self.code})'
