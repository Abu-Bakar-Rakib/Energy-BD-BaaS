from io import StringIO
import pytest
from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.core.management import call_command
from django.core.management.base import CommandError
from rest_framework.test import APIClient

from apps.accounts.models import CustomerProfile, MembershipCard

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


def test_init_admin_requires_env_vars(db, monkeypatch):
    monkeypatch.delenv('ADMIN_EMAIL', raising=False)
    monkeypatch.delenv('ADMIN_PASSWORD', raising=False)
    out = StringIO()
    err = StringIO()
    with pytest.raises(SystemExit) as exc:
        call_command('init_admin', stdout=out, stderr=err)
    assert exc.value.code == 1
    assert 'ADMIN_EMAIL' in err.getvalue()


def test_operations_admin_cannot_create_super_admin(api_client, db):
    ops = User.objects.create_user(
        username='ops_creator',
        email='opscreator@energybd.com',
        password='Password123!',
        role=User.Role.OPERATIONS_ADMIN,
    )
    api_client.force_authenticate(user=ops)
    res = api_client.post('/api/users/', {
        'username': 'rogue_super',
        'email': 'rogue@energybd.com',
        'password': 'Password123!',
        'role': User.Role.SUPER_ADMIN,
    }, format='json')
    assert res.status_code == 403


def test_login_throttling_blocks_excessive_attempts(api_client, db):
    cache.clear()
    User.objects.create_user(
        username='throttled_user',
        email='throttle@energybd.com',
        password='Password123!',
        role=User.Role.CUSTOMER,
    )
    statuses = []
    for _ in range(17):
        res = api_client.post('/api/auth/login/', {
            'email': 'throttle@energybd.com',
            'password': 'WrongPassword!',
        }, format='json')
        statuses.append(res.status_code)
    cache.clear()
    assert 429 in statuses


def test_pending_count_and_card_lookup_endpoints(api_client, db):
    ops = User.objects.create_user(
        username='ops_lookup',
        email='opslookup@energybd.com',
        password='Password123!',
        role=User.Role.OPERATIONS_ADMIN,
    )
    driver_user = User.objects.create_user(
        username='driver_lookup',
        email='driverlookup@energybd.com',
        password='Password123!',
        role=User.Role.CUSTOMER,
        first_name='Karim',
    )
    profile = CustomerProfile.objects.create(
        user=driver_user,
        verification_status=CustomerProfile.VerificationStatus.PENDING,
    )
    MembershipCard.objects.create(
        card_number='EBD-CARD-LOOKUP1',
        customer=profile,
        status=MembershipCard.Status.ACTIVE,
    )

    api_client.force_authenticate(user=ops)
    count_res = api_client.get('/api/customers/pending_count/')
    assert count_res.status_code == 200
    assert count_res.data['pending_count'] == 1

    card_res = api_client.get('/api/customers/by_card/?card_number=EBD-CARD-LOOKUP1')
    assert card_res.status_code == 200
    assert card_res.data['customer_code'] == profile.customer_code
