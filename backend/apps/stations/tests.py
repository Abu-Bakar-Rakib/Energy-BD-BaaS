import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.batteries.models import Battery, BatteryModel
from apps.stations.models import Station

User = get_user_model()


def test_station_inventory_requires_staff_and_lists_packs(db):
    station = Station.objects.create(
        name='Jatrabari Hub',
        code='EBD-ST-TEST',
        address='Jatrabari, Dhaka',
        city='Dhaka',
        phone='01400334960',
        latitude='23.710400',
        longitude='90.434900',
    )
    model = BatteryModel.objects.create(
        name='EBD-60V',
        voltage='60.00',
        capacity_ah='45.00',
        capacity_kwh='2.70',
    )
    Battery.objects.create(
        battery_code='BAT-ST-01',
        serial_number='SN-ST-01',
        model=model,
        status=Battery.Status.AT_STATION,
        current_station=station,
    )

    client = APIClient()
    assert client.get(f'/api/stations/{station.id}/inventory/').status_code == 401

    staff = User.objects.create_user(
        username='st_staff',
        email='ststaff@energybd.com',
        password='Password123!',
        role=User.Role.STATION_OPERATOR,
        assigned_station=station,
    )
    client.force_authenticate(user=staff)
    res = client.get(f'/api/stations/{station.id}/inventory/')
    assert res.status_code == 200
    assert len(res.data['batteries']) == 1
    assert res.data['batteries'][0]['battery_code'] == 'BAT-ST-01'
