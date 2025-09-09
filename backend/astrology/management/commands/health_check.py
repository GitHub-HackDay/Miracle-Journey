"""
Production health check management command.
"""
from django.core.management.base import BaseCommand
from django.db import connection
from django.core.cache import cache
from django.utils import timezone
import sys


class Command(BaseCommand):
    help = 'Perform comprehensive health check for production deployment'

    def add_arguments(self, parser):
        parser.add_argument(
            '--exit-code',
            action='store_true',
            help='Exit with non-zero code on health check failure',
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('🏥 Starting production health check...'))
        
        checks_passed = 0
        total_checks = 4
        
        # Check 1: Database connectivity
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
            self.stdout.write(self.style.SUCCESS('✅ Database connection: OK'))
            checks_passed += 1
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Database connection: FAILED ({e})'))

        # Check 2: Cache connectivity
        try:
            test_key = f'health_check_{timezone.now().timestamp()}'
            cache.set(test_key, 'test', 10)
            result = cache.get(test_key)
            if result == 'test':
                self.stdout.write(self.style.SUCCESS('✅ Cache connection: OK'))
                checks_passed += 1
                cache.delete(test_key)
            else:
                self.stdout.write(self.style.ERROR('❌ Cache connection: FAILED (value mismatch)'))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Cache connection: FAILED ({e})'))

        # Check 3: Environment variables
        import os
        required_vars = ['SECRET_KEY', 'DB_NAME', 'DB_USER', 'DB_PASSWORD']
        env_check_passed = True
        
        for var in required_vars:
            if not os.getenv(var):
                self.stdout.write(self.style.ERROR(f'❌ Missing environment variable: {var}'))
                env_check_passed = False
        
        if env_check_passed:
            self.stdout.write(self.style.SUCCESS('✅ Environment variables: OK'))
            checks_passed += 1
        else:
            self.stdout.write(self.style.ERROR('❌ Environment variables: FAILED'))

        # Check 4: Astrology service
        try:
            from astrology.astrology_service import AstrologyService
            from datetime import datetime
            test_date = datetime(1990, 1, 1)
            AstrologyService.get_zodiac_sign(test_date)
            self.stdout.write(self.style.SUCCESS('✅ Astrology service: OK'))
            checks_passed += 1
        except Exception as e:
            self.stdout.write(self.style.ERROR(f'❌ Astrology service: FAILED ({e})'))

        # Summary
        self.stdout.write('')
        if checks_passed == total_checks:
            self.stdout.write(self.style.SUCCESS(f'🎉 Health check passed! ({checks_passed}/{total_checks})'))
            if options['exit_code']:
                sys.exit(0)
        else:
            self.stdout.write(self.style.ERROR(f'💥 Health check failed! ({checks_passed}/{total_checks})'))
            if options['exit_code']:
                sys.exit(1)
