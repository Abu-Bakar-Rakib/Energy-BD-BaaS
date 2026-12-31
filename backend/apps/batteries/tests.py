from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.batteries.models import Battery, BatteryModel
from apps.stations.models import Station

User = get_user_model()


def test_battery_maintenance_lifecycle(db):
    station = Station.objects.create(
        name='Uttara Hub',
        code='EBD-UTT-TEST',
        address='Uttara, Dhaka',
        city='Dhaka',
        phone='01400334960',
        latitude='23.875900',
        longitude='90.379500',
    )
    model = BatteryModel.objects.create(
        name='EBD-60V-LFP',
        voltage='60.00',
        capacity_ah='45.00',
        capacity_kwh='2.70',
    )
    bat = Battery.objects.create(
        battery_code='BAT-MNT-01',
        serial_number='SN-MNT-01',
        model=model,
        status=Battery.Status.AT_STATION,
        current_station=station,
    )
    staff = User.objects.create_user(
        username='mnt_staff',
        email='mntstaff@energybd.com',
        password='Password123!',
        role=User.Role.OPERATIONS_ADMIN,
    )

    client = APIClient()
    client.force_authenticate(user=staff)

    send_res = client.post(
        f'/api/batteries/{bat.id}/send_maintenance/',
        {'maintenance_type': 'Cell Check', 'description': 'Voltage balancing', 'cost_bdt': '500'},
        format='json',
    )
    assert send_res.status_code == 201
    bat.refresh_from_db()
    assert bat.status == Battery.Status.UNDER_MAINTENANCE

    record_id = send_res.data['id']
    done_res = client.post(f'/api/maintenance/{record_id}/complete/', {}, format='json')
    assert done_res.status_code == 200
    assert done_res.data['status'] == 'COMPLETED'
    bat.refresh_from_db()
    assert bat.status == Battery.Status.AT_STATION
