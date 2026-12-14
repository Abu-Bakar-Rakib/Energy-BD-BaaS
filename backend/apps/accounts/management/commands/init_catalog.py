from django.core.management.base import BaseCommand
from apps.batteries.models import BatteryModel
from apps.subscriptions.models import SubscriptionPlan


class Command(BaseCommand):
    help = 'Initialize Energy BD battery models and subscription plans (no customer or demo transaction data).'

    def handle(self, *args, **options):
        model_lite, _ = BatteryModel.objects.get_or_create(
            name='EBD-LFP-48V30',
            defaults={
                'manufacturer': 'Energy BD Power Systems',
                'chemistry': 'LiFePO4',
                'voltage': '48.00',
                'capacity_ah': '30.00',
                'capacity_kwh': '1.44',
                'weight_kg': '14.20',
                'cycle_life': 2500,
                'compatible_vehicles': 'E-Bike, Delivery Scooter, Light Two-Wheeler',
                'description': 'Compact 48V LiFePO4 pack engineered for urban last-mile delivery riders.',
            },
        )
        model_pro, _ = BatteryModel.objects.get_or_create(
            name='EBD-LFP-60V45',
            defaults={
                'manufacturer': 'Energy BD Power Systems',
                'chemistry': 'LiFePO4',
                'voltage': '60.00',
                'capacity_ah': '45.00',
                'capacity_kwh': '2.70',
                'weight_kg': '21.50',
                'cycle_life': 3000,
                'compatible_vehicles': 'Electric Three-Wheeler (Easybike), E-Rickshaw',
                'description': 'High-torque 60V LiFePO4 pack built for Bangladesh passenger three-wheelers.',
            },
        )
        model_heavy, _ = BatteryModel.objects.get_or_create(
            name='EBD-LFP-72V60',
            defaults={
                'manufacturer': 'Energy BD Power Systems',
                'chemistry': 'LiFePO4',
                'voltage': '72.00',
                'capacity_ah': '60.00',
                'capacity_kwh': '4.32',
                'weight_kg': '29.00',
                'cycle_life': 3500,
                'compatible_vehicles': 'Commercial Cargo EV, Heavy Three-Wheeler',
                'description': 'Heavy-duty 72V LiFePO4 pack for commercial cargo and long-range fleet routes.',
            },
        )

        p1, created = SubscriptionPlan.objects.get_or_create(
            slug='rider-lite',
            defaults={
                'name': 'Rider Lite',
                'description': 'Ideal for part-time delivery riders and personal e-bikes.',
                'price_bdt': '2499.00',
                'duration_days': 30,
                'swap_limit': 30,
                'features': [
                    'Up to 30 battery swaps/month',
                    '48V 30Ah LiFePO4 pack access',
                    'Dhaka & Chattogram stations',
                    'Standard support',
                ],
                'is_popular': False,
                'is_active': True,
            },
        )
        if created:
            p1.compatible_battery_models.add(model_lite)

        p2, created = SubscriptionPlan.objects.get_or_create(
            slug='easybike-pro',
            defaults={
                'name': 'Easybike Pro',
                'description': 'Our most popular plan for daily passenger three-wheeler operators.',
                'price_bdt': '4999.00',
                'duration_days': 30,
                'swap_limit': None,
                'features': [
                    'Unlimited battery swaps',
                    '60V 45Ah high-torque pack access',
                    'Priority station queue',
                    '24/7 roadside assistance',
                ],
                'is_popular': True,
                'is_active': True,
            },
        )
        if created:
            p2.compatible_battery_models.add(model_pro, model_lite)

        p3, created = SubscriptionPlan.objects.get_or_create(
            slug='fleet-commercial',
            defaults={
                'name': 'Fleet Commercial',
                'description': 'Built for cargo EVs and commercial logistics fleets.',
                'price_bdt': '7999.00',
                'duration_days': 30,
                'swap_limit': None,
                'features': [
                    'Unlimited battery swaps',
                    '72V 60Ah heavy-duty pack access',
                    'Dedicated fleet account manager',
                    'Multi-station priority',
                ],
                'is_popular': False,
                'is_active': True,
            },
        )
        if created:
            p3.compatible_battery_models.add(model_heavy, model_pro)

        self.stdout.write(self.style.SUCCESS('Initialized Energy BD battery models and subscription plans.'))
