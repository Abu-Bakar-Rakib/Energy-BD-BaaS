from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()


class Command(BaseCommand):
    help = 'Create the single Super Admin account if none exists.'

    def handle(self, *args, **options):
        if User.objects.filter(role=User.Role.SUPER_ADMIN).exists():
            self.stdout.write(self.style.WARNING('Admin account already exists.'))
            return

        User.objects.create_user(
            username='admin',
            email='admin@energybd.com',
            password='Password123!',
            first_name='Admin',
            last_name='Energy BD',
            role=User.Role.SUPER_ADMIN,
            is_staff=True,
            is_superuser=True,
        )
        self.stdout.write(self.style.SUCCESS('Created single Admin account (admin@energybd.com).'))
