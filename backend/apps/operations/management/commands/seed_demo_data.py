import os
import secrets
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import AuditLog, CustomerProfile, MembershipCard, Notification
from apps.batteries.models import Battery, BatteryAssignment, BatteryModel, MaintenanceRecord
from apps.operations.models import Invoice, Payment, SwapTransaction
from apps.stations.models import Station
from apps.subscriptions.models import Subscription, SubscriptionPlan

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed realistic Energy BD demo data for development and testing.'

    @transaction.atomic
    def handle(self, *args, **options):
        if User.objects.filter(role=User.Role.SUPER_ADMIN).exists():
            self.stdout.write(self.style.WARNING('Demo data already seeded. Skipping.'))
            return

        today = timezone.now().date()
        now = timezone.now()

        admin_email = os.getenv('ADMIN_EMAIL', '').strip() or 'admin@energybd.com'
        admin_password = os.getenv('ADMIN_PASSWORD', '').strip()
        demo_password = os.getenv('DEMO_PASSWORD', '').strip()
        generated_password = None

        if not demo_password:
            generated_password = secrets.token_urlsafe(12)
            demo_password = generated_password
        if not admin_password:
            admin_password = demo_password

        # 1. Stations across Bangladesh (Dhaka, Chattogram, Sylhet)
        stations_data = [
            {
                'name': 'Energy BD Motijheel Hub',
                'code': 'EBD-DHK-01',
                'address': 'Plot 14, Toyenbee Circular Road, Motijheel, Dhaka 1000',
                'city': 'Dhaka',
                'area': 'Motijheel',
                'phone': '+880 1711-000101',
                'email': 'motijheel@energybd.com',
                'latitude': '23.733000',
                'longitude': '90.417200',
                'operating_hours': '05:30 AM - 11:30 PM',
                'capacity': 30,
                'status': Station.Status.ACTIVE,
            },
            {
                'name': 'Energy BD Mirpur-10 Station',
                'code': 'EBD-DHK-02',
                'address': 'House 22, Begum Rokeya Sarani, Mirpur-10, Dhaka 1216',
                'city': 'Dhaka',
                'area': 'Mirpur',
                'phone': '+880 1711-000102',
                'email': 'mirpur10@energybd.com',
                'latitude': '23.806900',
                'longitude': '90.368700',
                'operating_hours': '06:00 AM - 11:00 PM',
                'capacity': 24,
                'status': Station.Status.ACTIVE,
            },
            {
                'name': 'Energy BD Uttara Sector-7',
                'code': 'EBD-DHK-03',
                'address': 'Road 12, Sector 7, Uttara, Dhaka 1230',
                'city': 'Dhaka',
                'area': 'Uttara',
                'phone': '+880 1711-000103',
                'email': 'uttara@energybd.com',
                'latitude': '23.868200',
                'longitude': '90.400300',
                'operating_hours': '06:00 AM - 11:00 PM',
                'capacity': 20,
                'status': Station.Status.ACTIVE,
            },
            {
                'name': 'Energy BD Jatrabari Transit Hub',
                'code': 'EBD-DHK-04',
                'address': 'Demra Road, Jatrabari Chowrasta, Dhaka 1204',
                'city': 'Dhaka',
                'area': 'Jatrabari',
                'phone': '+880 1711-000104',
                'email': 'jatrabari@energybd.com',
                'latitude': '23.710400',
                'longitude': '90.434900',
                'operating_hours': '05:00 AM - 12:00 AM',
                'capacity': 28,
                'status': Station.Status.ACTIVE,
            },
            {
                'name': 'Energy BD Agrabad Station',
                'code': 'EBD-CTG-01',
                'address': 'Sk. Mujib Road, Agrabad Commercial Area, Chattogram 4100',
                'city': 'Chattogram',
                'area': 'Agrabad',
                'phone': '+880 1711-000201',
                'email': 'agrabad@energybd.com',
                'latitude': '22.323700',
                'longitude': '91.812400',
                'operating_hours': '06:00 AM - 11:00 PM',
                'capacity': 24,
                'status': Station.Status.ACTIVE,
            },
            {
                'name': 'Energy BD Zindabazar Hub',
                'code': 'EBD-SYL-01',
                'address': 'Zindabazar Point, Sylhet 3100',
                'city': 'Sylhet',
                'area': 'Zindabazar',
                'phone': '+880 1711-000301',
                'email': 'sylhet@energybd.com',
                'latitude': '24.894900',
                'longitude': '91.868700',
                'operating_hours': '06:30 AM - 10:30 PM',
                'capacity': 18,
                'status': Station.Status.MAINTENANCE,
            },
        ]
        stations = [Station.objects.create(**s) for s in stations_data]

        # 2. Staff Users (Only one Admin)
        admin_user = User.objects.create_user(
            username='admin',
            email=admin_email,
            password=admin_password,
            first_name='Tariq',
            last_name='Mahmud',
            phone='+880 1700-100001',
            role=User.Role.SUPER_ADMIN,
            is_staff=True,
            is_superuser=True,
        )
        operator = User.objects.create_user(
            username='operator1',
            email='operator1@energybd.com',
            password=demo_password,
            first_name='Kamrul',
            last_name='Hasan',
            phone='+880 1700-100003',
            role=User.Role.STATION_OPERATOR,
            assigned_station=stations[0],
        )

        # 3. Battery Models
        model_lite = BatteryModel.objects.create(
            name='EBD-LFP-48V30',
            manufacturer='Energy BD Power Systems',
            chemistry='LiFePO4',
            voltage='48.00',
            capacity_ah='30.00',
            capacity_kwh='1.44',
            weight_kg='14.20',
            cycle_life=2500,
            compatible_vehicles='E-Bike, Delivery Scooter, Light Two-Wheeler',
            description='Compact 48V LiFePO4 pack engineered for urban last-mile delivery riders.',
        )
        model_pro = BatteryModel.objects.create(
            name='EBD-LFP-60V45',
            manufacturer='Energy BD Power Systems',
            chemistry='LiFePO4',
            voltage='60.00',
            capacity_ah='45.00',
            capacity_kwh='2.70',
            weight_kg='21.50',
            cycle_life=3000,
            compatible_vehicles='Electric Three-Wheeler (Easybike), E-Rickshaw',
            description='High-torque 60V LiFePO4 pack built for Bangladesh passenger three-wheelers.',
        )
        model_heavy = BatteryModel.objects.create(
            name='EBD-LFP-72V60',
            manufacturer='Energy BD Power Systems',
            chemistry='LiFePO4',
            voltage='72.00',
            capacity_ah='60.00',
            capacity_kwh='4.32',
            weight_kg='29.00',
            cycle_life=3500,
            compatible_vehicles='Commercial Cargo EV, Heavy Three-Wheeler',
            description='Heavy-duty 72V LiFePO4 pack for commercial cargo and long-range fleet routes.',
        )

        # 4. Subscription Plans
        plan_starter = SubscriptionPlan.objects.create(
            name='Rider Lite',
            slug='rider-lite',
            description='Ideal for part-time delivery riders and personal e-bikes.',
            price_bdt='2499.00',
            duration_days=30,
            swap_limit=30,
            features=['Up to 30 battery swaps/month', '48V 30Ah LiFePO4 pack access', 'Dhaka & Chattogram stations', 'Standard support'],
            is_popular=False,
        )
        plan_starter.compatible_battery_models.add(model_lite)

        plan_pro = SubscriptionPlan.objects.create(
            name='Easybike Pro',
            slug='easybike-pro',
            description='Our most popular plan for daily passenger three-wheeler operators.',
            price_bdt='4999.00',
            duration_days=30,
            swap_limit=None,
            features=['Unlimited battery swaps', '60V 45Ah high-torque pack access', 'Priority station queue', '24/7 roadside assistance'],
            is_popular=True,
        )
        plan_pro.compatible_battery_models.add(model_pro, model_lite)

        plan_fleet = SubscriptionPlan.objects.create(
            name='Fleet Commercial',
            slug='fleet-commercial',
            description='Built for cargo EVs and commercial logistics fleets.',
            price_bdt='7999.00',
            duration_days=30,
            swap_limit=None,
            features=['Unlimited battery swaps', '72V 60Ah heavy-duty pack access', 'Dedicated fleet account manager', 'Multi-station priority'],
            is_popular=False,
        )
        plan_fleet.compatible_battery_models.add(model_heavy, model_pro)

        # 5. Customers, Membership Cards, Subscriptions
        customers_seed = [
            ('customer1', 'Rahim', 'Uddin', 'rahim@example.com', '+880 1811-111001', 'Motijheel, Dhaka', 'Electric Three-Wheeler (Easybike)', plan_pro, 'EBD-CARD-100001'),
            ('customer2', 'Karim', 'Mia', 'karim@example.com', '+880 1811-111002', 'Mirpur-10, Dhaka', 'Delivery Scooter', plan_starter, 'EBD-CARD-100002'),
            ('customer3', 'Sajjad', 'Hossain', 'sajjad@example.com', '+880 1811-111003', 'Uttara, Dhaka', 'Commercial Cargo EV', plan_fleet, 'EBD-CARD-100003'),
            ('customer4', 'Farhana', 'Akter', 'farhana@example.com', '+880 1811-111004', 'Agrabad, Chattogram', 'Electric Three-Wheeler (Easybike)', plan_pro, 'EBD-CARD-100004'),
        ]

        customer_profiles = []
        subscriptions = []
        for idx, (uname, fname, lname, email, phone, addr, vtype, plan, card_no) in enumerate(customers_seed):
            u = User.objects.create_user(
                username=uname,
                email=email,
                password=demo_password,
                first_name=fname,
                last_name=lname,
                phone=phone,
                role=User.Role.CUSTOMER,
            )
            prof = CustomerProfile.objects.create(
                user=u,
                address=addr,
                city='Chattogram' if 'Chattogram' in addr else 'Dhaka',
                nid_number=f'1990{100000 + idx}',
                vehicle_type=vtype,
                account_status=CustomerProfile.AccountStatus.ACTIVE,
            )
            MembershipCard.objects.create(
                card_number=card_no,
                customer=prof,
                status=MembershipCard.Status.ACTIVE,
                issued_at=now - timedelta(days=20),
                expires_at=today + timedelta(days=700),
            )
            sub = Subscription.objects.create(
                customer=prof,
                plan=plan,
                status=Subscription.Status.ACTIVE,
                start_date=today - timedelta(days=10),
                end_date=today + timedelta(days=20),
                swaps_used=idx + 2,
                auto_renew=True,
            )
            pay = Payment.objects.create(
                customer=prof,
                subscription=sub,
                amount_bdt=plan.price_bdt,
                payment_method=Payment.Method.BKASH if idx % 2 == 0 else Payment.Method.NAGAD,
                status=Payment.Status.PAID,
                paid_at=now - timedelta(days=10),
                recorded_by=admin_user,
                notes=f'Initial subscription payment for {plan.name}',
            )
            Invoice.objects.create(
                payment=pay,
                customer=prof,
                subscription=sub,
                amount_bdt=plan.price_bdt,
                tax_bdt=0,
                total_bdt=plan.price_bdt,
                status=Invoice.Status.PAID,
                due_date=today - timedelta(days=10),
            )
            Notification.objects.create(
                user=u,
                title='Welcome to Energy BD',
                message=f'Your {plan.name} plan and membership card {card_no} are active.',
                notification_type=Notification.Type.SUBSCRIPTION,
            )
            customer_profiles.append(prof)
            subscriptions.append(sub)

        # Unassigned spare membership cards
        for i in range(5, 8):
            MembershipCard.objects.create(
                card_number=f'EBD-CARD-10000{i}',
                status=MembershipCard.Status.UNASSIGNED,
            )

        # 6. Batteries (24 batteries across models, stations, customers, maintenance)
        all_models = [model_lite, model_pro, model_heavy]
        station_batteries = []
        assigned_batteries = []

        for i in range(1, 25):
            b_model = all_models[(i - 1) % 3]
            code = f'EBD-BAT-{i:03d}'
            serial = f'SN-LFP-2026-{1000 + i}'
            if i <= 4:
                # Assigned to customers 1..4 with compatible models
                cust = customer_profiles[i - 1]
                target_model = subscriptions[i - 1].plan.compatible_battery_models.first() or b_model
                b = Battery.objects.create(
                    battery_code=code,
                    serial_number=serial,
                    model=target_model,
                    status=Battery.Status.ASSIGNED,
                    assigned_customer=cust,
                    cycle_count=45 + i * 7,
                )
                BatteryAssignment.objects.create(
                    battery=b,
                    assignment_type=BatteryAssignment.AssignmentType.TO_CUSTOMER,
                    customer=cust,
                    assigned_by=operator,
                    notes='Active customer battery',
                )
                assigned_batteries.append(b)
            elif i <= 21:
                st = stations[(i - 5) % 5]
                b = Battery.objects.create(
                    battery_code=code,
                    serial_number=serial,
                    model=b_model,
                    status=Battery.Status.AT_STATION,
                    current_station=st,
                    cycle_count=20 + i * 5,
                )
                BatteryAssignment.objects.create(
                    battery=b,
                    assignment_type=BatteryAssignment.AssignmentType.TO_STATION,
                    station=st,
                    assigned_by=admin_user,
                    notes=f'Stocked at {st.code}',
                )
                station_batteries.append(b)
            else:
                st = stations[0]
                b = Battery.objects.create(
                    battery_code=code,
                    serial_number=serial,
                    model=b_model,
                    status=Battery.Status.UNDER_MAINTENANCE,
                    current_station=st,
                    cycle_count=180 + i * 3,
                    condition_notes='Scheduled terminal & casing inspection',
                )
                MaintenanceRecord.objects.create(
                    battery=b,
                    station=st,
                    maintenance_type='Cell Balancing & Terminal Inspection',
                    description='Routine preventive inspection after 180+ cycles.',
                    cost_bdt='650.00',
                    status=MaintenanceRecord.Status.IN_PROGRESS,
                    performed_by=admin_user,
                )

        # 7. Historical Swap Transactions
        for idx, cust in enumerate(customer_profiles):
            issued = assigned_batteries[idx]
            returned = station_batteries[idx] if idx < len(station_batteries) else None
            SwapTransaction.objects.create(
                customer=cust,
                station=stations[idx % 4],
                returned_battery=returned,
                issued_battery=issued,
                subscription=subscriptions[idx],
                processed_by=operator,
                status=SwapTransaction.Status.COMPLETED,
                notes='Routine station swap',
            )

        AuditLog.objects.create(
            actor=admin_user,
            action='DEMO_DATA_SEEDED',
            entity_type='System',
            entity_id='seed',
            details={'stations': len(stations), 'batteries': 24, 'customers': len(customer_profiles)},
        )
        self.stdout.write(self.style.SUCCESS('Successfully seeded Energy BD demo data!'))
        if generated_password:
            self.stdout.write(self.style.WARNING(
                f'Generated one-time demo password for seeded accounts ({admin_email}, operator1@energybd.com, rahim@example.com): {generated_password}'
            ))
