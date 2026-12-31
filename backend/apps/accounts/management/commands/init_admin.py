import os
import sys
from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

User = get_user_model()


class Command(BaseCommand):
    help = 'Create the single Super Admin account from ADMIN_EMAIL and ADMIN_PASSWORD environment variables.'

    def handle(self, *args, **options):
        if User.objects.filter(role=User.Role.SUPER_ADMIN).exists():
            self.stdout.write(self.style.WARNING('Admin account already exists.'))
            return

        email = os.getenv('ADMIN_EMAIL', '').strip()
        password = os.getenv('ADMIN_PASSWORD', '').strip()
        if not email or not password:
            self.stderr.write(
                self.style.ERROR('Error: ADMIN_EMAIL and ADMIN_PASSWORD environment variables must be set.')
            )
            sys.exit(1)

        username = os.getenv('ADMIN_USERNAME', '').strip() or email.split('@')[0]
        User.objects.create_user(
            username=username,
            email=email,
            password=password,
            first_name=os.getenv('ADMIN_FIRST_NAME', 'Admin'),
            last_name=os.getenv('ADMIN_LAST_NAME', 'Energy BD'),
            role=User.Role.SUPER_ADMIN,
            is_staff=True,
            is_superuser=True,
        )
        self.stdout.write(self.style.SUCCESS(f'Created single Admin account ({email}).'))
