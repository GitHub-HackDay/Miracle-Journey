from django.core.management.base import BaseCommand
from django.contrib.auth.models import User


class Command(BaseCommand):
    help = "Create a temporary user with a known username/password for testing"

    def add_arguments(self, parser):
        parser.add_argument('--username', type=str, default='ramya')
        parser.add_argument('--password', type=str, default='TempPass!123')
        parser.add_argument('--email', type=str, default='ramyajayaraman10@gmail.com')

    def handle(self, *args, **options):
        username = options['username']
        password = options['password']
        email = options['email']

        user, created = User.objects.get_or_create(username=username, defaults={'email': email})
        if created:
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.SUCCESS(f"Created temp user '{username}' (id={user.id})"))
        else:
            # Update password/email if user exists
            user.email = email
            user.set_password(password)
            user.save()
            self.stdout.write(self.style.WARNING(f"Updated existing user '{username}' (id={user.id})"))
