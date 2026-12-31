import uuid
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from .models import CustomerProfile, MembershipCard, Notification
from .utils import log_audit, notify_user

User = get_user_model()


def update_own_profile(user, data, files, request=None):
    for field in ('first_name', 'last_name', 'phone', 'email'):
        if field in data and data[field] is not None:
            val = str(data[field]).strip()
            if field == 'email' and val and val.lower() != user.email.lower():
                if User.objects.filter(email__iexact=val).exclude(pk=user.pk).exists():
                    raise ValidationError({'detail': 'This email is already in use.'})
            setattr(user, field, val)

    if data.get('remove_avatar') in ('true', '1', True):
        if user.avatar:
            user.avatar.delete(save=False)
        user.avatar = None
    elif 'avatar' in files:
        uploaded = files['avatar']
        allowed_types = {'image/jpeg', 'image/png', 'image/webp'}
        allowed_exts = ('.jpg', '.jpeg', '.png', '.webp')
        if uploaded.size > 2 * 1024 * 1024:
            raise ValidationError({'detail': 'Profile image must be 2 MB or smaller.'})
        if uploaded.content_type not in allowed_types or not uploaded.name.lower().endswith(allowed_exts):
            raise ValidationError({'detail': 'Only JPG, PNG, or WebP images are allowed.'})
        if user.avatar:
            user.avatar.delete(save=False)
        user.avatar = uploaded

    if data.get('new_password'):
        current_pw = str(data.get('current_password', ''))
        new_pw = str(data['new_password'])
        confirm_pw = data.get('confirm_password')
        if not current_pw or not user.check_password(current_pw):
            raise ValidationError({'detail': 'Present password is incorrect.'})
        try:
            validate_password(new_pw, user=user)
        except DjangoValidationError as exc:
            raise ValidationError({'detail': exc.messages[0]})
        if confirm_pw is not None and str(confirm_pw) != new_pw:
            raise ValidationError({'detail': 'New passwords do not match.'})
        user.set_password(new_pw)

    user.save()

    profile = getattr(user, 'customer_profile', None)
    if profile:
        for field in ('address', 'city', 'nid_number', 'vehicle_type', 'vehicle_model', 'emergency_contact'):
            if field in data:
                setattr(profile, field, data[field])
        profile.save()

    log_audit(user, 'PROFILE_UPDATED', 'User', user.id, {}, request)
    return user, profile


@transaction.atomic
def set_customer_account_status(profile, new_status, actor, request=None):
    if new_status not in CustomerProfile.AccountStatus.values:
        raise ValidationError({'detail': 'Invalid account status.'})
    profile.account_status = new_status
    profile.save(update_fields=['account_status', 'updated_at'])
    profile.user.is_active = new_status == CustomerProfile.AccountStatus.ACTIVE
    profile.user.save(update_fields=['is_active'])
    log_audit(actor, f'CUSTOMER_STATUS_{new_status}', 'CustomerProfile', profile.id, {}, request)
    notify_user(
        profile.user,
        f'Account Status Updated: {new_status}',
        f'Your Energy BD account status has been set to {new_status}.',
        Notification.Type.ALERT,
    )
    return profile


@transaction.atomic
def assign_membership_card(profile, actor, card_id=None, card_number='', request=None):
    if card_id:
        card = MembershipCard.objects.select_for_update().filter(id=card_id).first()
        if not card:
            raise NotFound('Membership card not found.')
    else:
        cleaned = (card_number or '').strip()
        card = MembershipCard.objects.create(
            card_number=cleaned or f'EBD-CARD-{uuid.uuid4().hex[:8].upper()}',
            status=MembershipCard.Status.UNASSIGNED,
        )

    if card.customer and card.customer != profile:
        raise ValidationError({'detail': 'This membership card is already assigned to another driver.'})

    card.customer = profile
    card.status = MembershipCard.Status.ACTIVE
    card.issued_at = timezone.now()
    if not card.expires_at:
        card.expires_at = (timezone.now() + timedelta(days=365 * 2)).date()
    card.save()

    log_audit(
        actor,
        'MEMBERSHIP_CARD_ASSIGNED',
        'MembershipCard',
        card.id,
        {'card_number': card.card_number, 'customer_code': profile.customer_code},
        request,
    )
    notify_user(
        profile.user,
        'Membership Card Assigned',
        f'Membership card {card.card_number} has been assigned and activated for your account.',
        Notification.Type.INFO,
    )
    return card


@transaction.atomic
def verify_customer(profile, actor, card_number='', request=None):
    profile.verification_status = CustomerProfile.VerificationStatus.VERIFIED
    profile.verified_at = timezone.now()
    profile.verified_by = actor
    profile.save(update_fields=['verification_status', 'verified_at', 'verified_by', 'updated_at'])

    cleaned = (card_number or '').strip()
    card = profile.membership_cards.filter(status=MembershipCard.Status.ACTIVE).first()
    if not card:
        card = MembershipCard.objects.create(
            card_number=cleaned or f'EBD-CARD-{uuid.uuid4().hex[:8].upper()}',
            customer=profile,
            status=MembershipCard.Status.ACTIVE,
            issued_at=timezone.now(),
            expires_at=(timezone.now() + timedelta(days=365 * 2)).date(),
        )

    log_audit(
        actor,
        'CUSTOMER_VERIFIED',
        'CustomerProfile',
        profile.id,
        {'customer_code': profile.customer_code, 'card_number': card.card_number},
        request,
    )
    notify_user(
        profile.user,
        'Account Verified & Card Issued',
        f'Your Energy BD account has been verified and membership card {card.card_number} is now active.',
        Notification.Type.INFO,
    )
    return profile


def reject_customer(profile, actor, reason='Verification declined by admin.', request=None):
    profile.verification_status = CustomerProfile.VerificationStatus.REJECTED
    profile.notes = reason
    profile.save(update_fields=['verification_status', 'notes', 'updated_at'])
    log_audit(actor, 'CUSTOMER_VERIFICATION_REJECTED', 'CustomerProfile', profile.id, {'reason': reason}, request)
    notify_user(
        profile.user,
        'Verification Update',
        f'Your account verification was declined: {reason}',
        Notification.Type.ALERT,
    )
    return profile


def lookup_customer_by_card(card_number):
    cleaned = (card_number or '').strip()
    if not cleaned:
        raise ValidationError({'detail': 'Please enter a membership card number.'})
    card = (
        MembershipCard.objects.select_related('customer__user')
        .filter(card_number__iexact=cleaned)
        .first()
    )
    if not card or not card.customer:
        raise NotFound(f'No customer found for card number "{cleaned}".')
    return card.customer


def set_membership_card_status(card, new_status, actor, request=None):
    if new_status not in MembershipCard.Status.values:
        raise ValidationError({'detail': 'Invalid card status.'})
    card.status = new_status
    card.save(update_fields=['status', 'updated_at'])
    log_audit(actor, f'MEMBERSHIP_CARD_{new_status}', 'MembershipCard', card.id, {'card_number': card.card_number}, request)
    if card.customer:
        notify_user(
            card.customer.user,
            f'Membership Card {new_status}',
            f'Your membership card {card.card_number} status is now {new_status}.',
            Notification.Type.ALERT,
        )
    return card
