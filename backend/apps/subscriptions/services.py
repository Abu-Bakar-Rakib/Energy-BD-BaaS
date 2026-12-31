from datetime import timedelta
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError

from apps.accounts.models import CustomerProfile, Notification
from apps.accounts.utils import log_audit, notify_user
from apps.operations.models import Invoice, Payment
from .models import Subscription, SubscriptionPlan


@transaction.atomic
def subscribe_customer_to_plan(actor, plan_id, payment_method, auto_renew=False, customer_id=None, request=None):
    profile = getattr(actor, 'customer_profile', None)
    if not profile and customer_id and actor.role in ('SUPER_ADMIN', 'OPERATIONS_ADMIN'):
        profile = CustomerProfile.objects.filter(id=customer_id).first()
    if not profile:
        raise ValidationError({'detail': 'Customer profile not found.'})

    plan = SubscriptionPlan.objects.filter(id=plan_id, is_active=True).first()
    if not plan:
        raise NotFound('Active subscription plan not found.')

    today = timezone.now().date()
    Subscription.objects.filter(customer=profile, status=Subscription.Status.ACTIVE).update(
        status=Subscription.Status.EXPIRED
    )

    subscription = Subscription.objects.create(
        customer=profile,
        plan=plan,
        status=Subscription.Status.ACTIVE,
        start_date=today,
        end_date=today + timedelta(days=plan.duration_days),
        swaps_used=0,
        auto_renew=bool(auto_renew),
    )

    payment = Payment.objects.create(
        customer=profile,
        subscription=subscription,
        amount_bdt=plan.price_bdt,
        payment_method=payment_method,
        status=Payment.Status.PAID,
        paid_at=timezone.now(),
        recorded_by=actor,
        notes=f'Subscription to {plan.name}',
    )

    Invoice.objects.create(
        payment=payment,
        customer=profile,
        subscription=subscription,
        amount_bdt=plan.price_bdt,
        tax_bdt=0,
        total_bdt=plan.price_bdt,
        status=Invoice.Status.PAID,
        due_date=today,
    )

    log_audit(actor, 'SUBSCRIPTION_CREATED', 'Subscription', subscription.id, {'plan': plan.name}, request)
    notify_user(
        profile.user,
        'Subscription Activated',
        f'Your {plan.name} subscription is active until {subscription.end_date}.',
        Notification.Type.SUBSCRIPTION,
    )
    return subscription


@transaction.atomic
def renew_subscription(sub, actor, payment_method, request=None):
    if actor.role == 'CUSTOMER' and sub.customer.user_id != actor.id:
        raise PermissionDenied('You cannot renew another driver subscription.')

    today = timezone.now().date()
    base_date = max(today, sub.end_date) if sub.status == Subscription.Status.ACTIVE else today
    if sub.status != Subscription.Status.ACTIVE:
        sub.start_date = today
    sub.status = Subscription.Status.ACTIVE
    sub.end_date = base_date + timedelta(days=sub.plan.duration_days)
    sub.swaps_used = 0
    sub.save()

    payment = Payment.objects.create(
        customer=sub.customer,
        subscription=sub,
        amount_bdt=sub.plan.price_bdt,
        payment_method=payment_method,
        status=Payment.Status.PAID,
        paid_at=timezone.now(),
        recorded_by=actor,
        notes=f'Renewal of {sub.plan.name}',
    )
    Invoice.objects.create(
        payment=payment,
        customer=sub.customer,
        subscription=sub,
        amount_bdt=sub.plan.price_bdt,
        tax_bdt=0,
        total_bdt=sub.plan.price_bdt,
        status=Invoice.Status.PAID,
        due_date=today,
    )

    log_audit(actor, 'SUBSCRIPTION_RENEWED', 'Subscription', sub.id, {'plan': sub.plan.name}, request)
    notify_user(
        sub.customer.user,
        'Subscription Renewed',
        f'Your {sub.plan.name} subscription has been renewed until {sub.end_date}.',
        Notification.Type.SUBSCRIPTION,
    )
    return sub


def cancel_subscription(sub, actor, request=None):
    if actor.role == 'CUSTOMER' and sub.customer.user_id != actor.id:
        raise PermissionDenied('You cannot cancel another driver subscription.')
    sub.status = Subscription.Status.CANCELLED
    sub.auto_renew = False
    sub.save(update_fields=['status', 'auto_renew', 'updated_at'])
    log_audit(actor, 'SUBSCRIPTION_CANCELLED', 'Subscription', sub.id, {}, request)
    return sub
