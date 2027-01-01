from datetime import timedelta
import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.accounts.models import CustomerProfile, MembershipCard
from apps.batteries.models import Battery, BatteryModel
from apps.stations.models import Station
from apps.subscriptions.models import Subscription, SubscriptionPlan

User = get_user_model()


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def setup_data(db):
    station1 = Station.objects.create(
        name='Motijheel Hub',
        code='EBD-T-01',
        address='Motijheel, Dhaka',
        city='Dhaka',
        phone='+8801711000001',
        latitude='23.733000',
        longitude='90.417200',
    )
    station2 = Station.objects.create(
        name='Mirpur Hub',
        code='EBD-T-02',
        address='Mirpur, Dhaka',
        city='Dhaka',
        phone='+8801711000002',
        latitude='23.806900',
        longitude='90.368700',
    )
    model_48 = BatteryModel.objects.create(
        name='EBD-48V',
        voltage='48.00',
        capacity_ah='30.00',
        capacity_kwh='1.44',
    )
    model_72 = BatteryModel.objects.create(
        name='EBD-72V',
        voltage='72.00',
        capacity_ah='60.00',
        capacity_kwh='4.32',
    )
    plan = SubscriptionPlan.objects.create(
        name='Rider Test',
        slug='rider-test',
        description='Test plan',
        price_bdt='2500.00',
        duration_days=30,
        swap_limit=5,
    )
    plan.compatible_battery_models.add(model_48)

    operator = User.objects.create_user(
        username='op1',
        email='op1@energybd.com',
        password='Password123!',
        role=User.Role.STATION_OPERATOR,
        assigned_station=station1,
    )
    cust_user = User.objects.create_user(
        username='cust1',
        email='cust1@energybd.com',
        password='Password123!',
        role=User.Role.CUSTOMER,
        first_name='Rahim',
    )
    customer = CustomerProfile.objects.create(
        user=cust_user,
        verification_status=CustomerProfile.VerificationStatus.VERIFIED,
    )
    MembershipCard.objects.create(
        card_number='EBD-TEST-0001',
        customer=customer,
        status=MembershipCard.Status.ACTIVE,
    )
    today = timezone.now().date()
    sub = Subscription.objects.create(
        customer=customer,
        plan=plan,
        status=Subscription.Status.ACTIVE,
        start_date=today,
        end_date=today + timedelta(days=30),
    )

    bat_assigned = Battery.objects.create(
        battery_code='BAT-001',
        serial_number='SN-001',
        model=model_48,
        status=Battery.Status.ASSIGNED,
        assigned_customer=customer,
    )
    bat_ready = Battery.objects.create(
        battery_code='BAT-002',
        serial_number='SN-002',
        model=model_48,
        status=Battery.Status.AT_STATION,
        current_station=station1,
    )
    bat_incompat = Battery.objects.create(
        battery_code='BAT-003',
        serial_number='SN-003',
        model=model_72,
        status=Battery.Status.AT_STATION,
        current_station=station1,
    )
    bat_maint = Battery.objects.create(
        battery_code='BAT-004',
        serial_number='SN-004',
        model=model_48,
        status=Battery.Status.UNDER_MAINTENANCE,
        current_station=station1,
    )

    return {
        'station1': station1,
        'station2': station2,
        'operator': operator,
        'cust_user': cust_user,
        'customer': customer,
        'sub': sub,
        'bat_assigned': bat_assigned,
        'bat_ready': bat_ready,
        'bat_incompat': bat_incompat,
        'bat_maint': bat_maint,
    }


def test_register_and_login_jwt(api_client, db):
    res = api_client.post('/api/auth/register/', {
        'username': 'newrider',
        'email': 'newrider@example.com',
        'password': 'Password123!',
        'first_name': 'Sabbir',
        'phone': '+8801712345678',
    }, format='json')
    assert res.status_code == 201
    assert 'access' in res.data
    assert res.data['user']['role'] == 'CUSTOMER'

    login_res = api_client.post('/api/auth/login/', {
        'email': 'newrider@example.com',
        'password': 'Password123!',
    }, format='json')
    assert login_res.status_code == 200
    assert 'access' in login_res.data


def test_rbac_customer_cannot_access_admin_dashboard(api_client, setup_data):
    api_client.force_authenticate(user=setup_data['cust_user'])
    res = api_client.get('/api/dashboard/admin/')
    assert res.status_code == 403

    cust_res = api_client.get('/api/dashboard/customer/')
    assert cust_res.status_code == 200


def test_swap_rejects_unavailable_and_incompatible_batteries(api_client, setup_data):
    api_client.force_authenticate(user=setup_data['operator'])

    # Maintenance battery rejected
    res_maint = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_maint'].id,
    }, format='json')
    assert res_maint.status_code == 400

    # Incompatible model rejected
    res_incompat = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_incompat'].id,
    }, format='json')
    assert res_incompat.status_code == 400

    # Wrong station rejected for operator
    res_station = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station2'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_ready'].id,
    }, format='json')
    assert res_station.status_code == 403


def test_valid_swap_transaction_updates_state(api_client, setup_data):
    api_client.force_authenticate(user=setup_data['operator'])
    res = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_ready'].id,
        'notes': 'Smooth swap',
    }, format='json')
    assert res.status_code == 201

    setup_data['bat_assigned'].refresh_from_db()
    setup_data['bat_ready'].refresh_from_db()
    setup_data['sub'].refresh_from_db()

    assert setup_data['bat_assigned'].status == Battery.Status.AT_STATION
    assert setup_data['bat_assigned'].cycle_count == 1
    assert setup_data['bat_assigned'].assigned_customer is None
    assert setup_data['bat_ready'].status == Battery.Status.ASSIGNED
    assert setup_data['bat_ready'].assigned_customer_id == setup_data['customer'].id
    assert setup_data['sub'].swaps_used == 1


def test_customer_verification_workflow_and_swap_block(api_client, setup_data):
    # Newly registered customer starts as PENDING with no card
    reg_res = api_client.post('/api/auth/register/', {
        'username': 'pendingrider',
        'email': 'pending@example.com',
        'password': 'Password123!',
        'first_name': 'Pending',
        'phone': '01400334960',
    }, format='json')
    assert reg_res.status_code == 201
    profile_id = reg_res.data['user']['customer_profile_id']
    profile = CustomerProfile.objects.get(id=profile_id)
    assert profile.verification_status == CustomerProfile.VerificationStatus.PENDING
    assert profile.membership_cards.count() == 0

    # Customer can log in and view dashboard with pending verification
    pending_user = User.objects.get(username='pendingrider')
    api_client.force_authenticate(user=pending_user)
    dash_res = api_client.get('/api/dashboard/customer/')
    assert dash_res.status_code == 200
    assert dash_res.data['verification_status'] == 'PENDING'
    assert dash_res.data['active_card'] is None

    # Unverified customer cannot swap batteries
    api_client.force_authenticate(user=setup_data['operator'])
    swap_res = api_client.post('/api/swaps/', {
        'customer': profile.id,
        'station': setup_data['station1'].id,
        'issued_battery': setup_data['bat_ready'].id,
    }, format='json')
    assert swap_res.status_code == 400

    # Admin verifies customer and issues active membership card
    admin_user = User.objects.create_user(
        username='sec_admin',
        email='sec_admin@energybd.com',
        password='Password123!',
        role=User.Role.SUPER_ADMIN,
    )
    api_client.force_authenticate(user=admin_user)
    verify_res = api_client.post(f'/api/customers/{profile.id}/verify/', {}, format='json')
    assert verify_res.status_code == 200
    assert verify_res.data['verification_status'] == 'VERIFIED'
    assert verify_res.data['active_card']['status'] == 'ACTIVE'


def test_security_rbac_and_privilege_escalation_blocked(api_client, setup_data):
    ops = User.objects.create_user(
        username='ops1',
        email='ops1@energybd.com',
        password='Password123!',
        role=User.Role.OPERATIONS_ADMIN,
    )
    # Operations admin cannot escalate themselves to SUPER_ADMIN
    api_client.force_authenticate(user=ops)
    esc_res = api_client.patch(f'/api/users/{ops.id}/', {'role': 'SUPER_ADMIN'}, format='json')
    assert esc_res.status_code == 403

    # Anonymous user cannot view internal station battery serial numbers
    api_client.force_authenticate(user=None)
    inv_res = api_client.get(f'/api/stations/{setup_data["station1"].id}/inventory/')
    assert inv_res.status_code == 401


def test_swap_blocked_when_subscription_expired(api_client, setup_data):
    sub = setup_data['sub']
    sub.end_date = timezone.now().date() - timedelta(days=1)
    sub.save(update_fields=['end_date'])

    api_client.force_authenticate(user=setup_data['operator'])
    res = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_ready'].id,
    }, format='json')
    assert res.status_code == 400


def test_station_operator_cannot_view_other_station_swaps(api_client, setup_data):
    other_operator = User.objects.create_user(
        username='op2',
        email='op2@energybd.com',
        password='Password123!',
        role=User.Role.STATION_OPERATOR,
        assigned_station=setup_data['station2'],
    )
    api_client.force_authenticate(user=setup_data['operator'])
    res = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_ready'].id,
    }, format='json')
    assert res.status_code == 201

    api_client.force_authenticate(user=other_operator)
    list_res = api_client.get('/api/swaps/')
    assert list_res.status_code == 200
    assert list_res.data['count'] == 0


def test_station_operator_cannot_modify_customer_or_view_swaps_unassigned(api_client, setup_data):
    api_client.force_authenticate(user=setup_data['operator'])
    res = api_client.post('/api/swaps/', {
        'customer': setup_data['customer'].id,
        'station': setup_data['station1'].id,
        'returned_battery': setup_data['bat_assigned'].id,
        'issued_battery': setup_data['bat_ready'].id,
    }, format='json')
    assert res.status_code == 201

    patch_res = api_client.patch(
        f'/api/customers/{setup_data["customer"].id}/',
        {'verification_status': 'REJECTED'},
        format='json',
    )
    assert patch_res.status_code == 403

    del_res = api_client.delete(f'/api/customers/{setup_data["customer"].id}/')
    assert del_res.status_code == 403

    unassigned_op = User.objects.create_user(
        username='op_unassigned',
        email='op_unassigned@energybd.com',
        password='Password123!',
        role=User.Role.STATION_OPERATOR,
    )
    api_client.force_authenticate(user=unassigned_op)
    swaps_res = api_client.get('/api/swaps/')
    assert swaps_res.status_code == 200
    assert swaps_res.data['count'] == 0

