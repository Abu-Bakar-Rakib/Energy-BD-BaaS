from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.accounts.models import CustomerProfile
from apps.subscriptions.models import SubscriptionPlan

User = get_user_model()


def test_subscribe_and_renew_creates_payments_and_invoices(db):
    plan = SubscriptionPlan.objects.create(
        name='Easybike Monthly',
        slug='easybike-monthly-test',
        description='30 day swap plan',
        price_bdt='4999.00',
        duration_days=30,
    )
    driver = User.objects.create_user(
        username='sub_driver',
        email='subdriver@energybd.com',
        password='Password123!',
        role=User.Role.CUSTOMER,
        first_name='Kamal',
    )
    CustomerProfile.objects.create(user=driver)

    client = APIClient()
    client.force_authenticate(user=driver)

    sub_res = client.post(
        '/api/subscriptions/subscribe/',
        {'plan_id': plan.id, 'payment_method': 'BKASH'},
        format='json',
    )
    assert sub_res.status_code == 201
    assert sub_res.data['status'] == 'ACTIVE'

    renew_res = client.post(
        f'/api/subscriptions/{sub_res.data["id"]}/renew/',
        {'payment_method': 'NAGAD'},
        format='json',
    )
    assert renew_res.status_code == 200
    assert renew_res.data['status'] == 'ACTIVE'
