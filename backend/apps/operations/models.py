import uuid
from django.conf import settings
from django.db import models


class SwapTransaction(models.Model):
    class Status(models.TextChoices):
        COMPLETED = 'COMPLETED', 'Completed'
        CANCELLED = 'CANCELLED', 'Cancelled'

    transaction_code = models.CharField(max_length=40, unique=True, db_index=True, blank=True)
    customer = models.ForeignKey(
        'accounts.CustomerProfile',
        on_delete=models.PROTECT,
        related_name='swap_transactions',
    )
    station = models.ForeignKey(
        'stations.Station',
        on_delete=models.PROTECT,
        related_name='swap_transactions',
    )
    returned_battery = models.ForeignKey(
        'batteries.Battery',
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='swaps_returned',
    )
    issued_battery = models.ForeignKey(
        'batteries.Battery',
        on_delete=models.PROTECT,
        related_name='swaps_issued',
    )
    subscription = models.ForeignKey(
        'subscriptions.Subscription',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='swap_transactions',
    )
    processed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='swaps_processed',
    )
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.COMPLETED, db_index=True)
    notes = models.TextField(blank=True)
    swap_time = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-swap_time']
        indexes = [
            models.Index(fields=['station', 'swap_time']),
            models.Index(fields=['customer', 'swap_time']),
        ]

    def save(self, *args, **kwargs):
        if not self.transaction_code:
            self.transaction_code = f'SWP-{uuid.uuid4().hex[:8].upper()}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.transaction_code} - {self.customer.customer_code} @ {self.station.code}'


class Payment(models.Model):
    class Method(models.TextChoices):
        BKASH = 'BKASH', 'bKash'
        NAGAD = 'NAGAD', 'Nagad'
        CARD = 'CARD', 'Card'
        CASH = 'CASH', 'Cash'
        BANK_TRANSFER = 'BANK_TRANSFER', 'Bank Transfer'

    class Status(models.TextChoices):
        PAID = 'PAID', 'Paid'
        PENDING = 'PENDING', 'Pending'
        FAILED = 'FAILED', 'Failed'
        REFUNDED = 'REFUNDED', 'Refunded'

    payment_reference = models.CharField(max_length=40, unique=True, db_index=True, blank=True)
    customer = models.ForeignKey(
        'accounts.CustomerProfile',
        on_delete=models.PROTECT,
        related_name='payments',
    )
    subscription = models.ForeignKey(
        'subscriptions.Subscription',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments',
    )
    amount_bdt = models.DecimalField(max_digits=10, decimal_places=2)
    payment_method = models.CharField(max_length=20, choices=Method.choices, default=Method.BKASH)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PAID, db_index=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    recorded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='payments_recorded',
    )
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.payment_reference:
            self.payment_reference = f'PAY-{uuid.uuid4().hex[:8].upper()}'
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.payment_reference} - BDT {self.amount_bdt} ({self.status})'


class Invoice(models.Model):
    class Status(models.TextChoices):
        PAID = 'PAID', 'Paid'
        UNPAID = 'UNPAID', 'Unpaid'
        VOID = 'VOID', 'Void'

    invoice_number = models.CharField(max_length=40, unique=True, db_index=True, blank=True)
    payment = models.OneToOneField(
        Payment,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoice',
    )
    customer = models.ForeignKey(
        'accounts.CustomerProfile',
        on_delete=models.PROTECT,
        related_name='invoices',
    )
    subscription = models.ForeignKey(
        'subscriptions.Subscription',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='invoices',
    )
    amount_bdt = models.DecimalField(max_digits=10, decimal_places=2)
    tax_bdt = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_bdt = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PAID, db_index=True)
    issued_at = models.DateTimeField(auto_now_add=True)
    due_date = models.DateField(null=True, blank=True)

    class Meta:
        ordering = ['-issued_at']

    def save(self, *args, **kwargs):
        if not self.invoice_number:
            self.invoice_number = f'INV-{uuid.uuid4().hex[:8].upper()}'
        if not self.total_bdt:
            self.total_bdt = self.amount_bdt + self.tax_bdt
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.invoice_number} - BDT {self.total_bdt}'
