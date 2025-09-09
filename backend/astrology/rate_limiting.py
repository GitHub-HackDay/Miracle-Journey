"""
Production-ready views with rate limiting and enhanced security.
"""
from functools import wraps
from django.core.cache import cache
from django.http import JsonResponse
from rest_framework import status
import time
import logging

logger = logging.getLogger(__name__)


def rate_limit(key_func, rate='60/hour'):
    """
    Simple rate limiting decorator for production use.
    """
    def decorator(func):
        @wraps(func)
        def wrapper(request, *args, **kwargs):
            # Parse rate
            count, period = rate.split('/')
            count = int(count)
            
            period_seconds = {
                'second': 1,
                'minute': 60,
                'hour': 3600,
                'day': 86400
            }.get(period, 3600)
            
            # Generate cache key
            cache_key = f"rate_limit:{key_func(request)}:{int(time.time() // period_seconds)}"
            
            # Check current count
            current_count = cache.get(cache_key, 0)
            
            if current_count >= count:
                logger.warning(f"Rate limit exceeded for {key_func(request)}")
                return JsonResponse({
                    'error': 'Rate limit exceeded. Please try again later.',
                    'code': 'RATE_LIMIT_EXCEEDED'
                }, status=status.HTTP_429_TOO_MANY_REQUESTS)
            
            # Increment count
            cache.set(cache_key, current_count + 1, period_seconds)
            
            return func(request, *args, **kwargs)
        return wrapper
    return decorator


def get_client_ip(request):
    """Get client IP address for rate limiting."""
    x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
    if x_forwarded_for:
        ip = x_forwarded_for.split(',')[0]
    else:
        ip = request.META.get('REMOTE_ADDR')
    return ip


def get_user_key(request):
    """Get user-based key for rate limiting."""
    if request.user.is_authenticated:
        return f"user:{request.user.id}"
    return f"ip:{get_client_ip(request)}"


# Rate limiting decorators for different endpoints
ai_chat_rate_limit = rate_limit(get_user_key, '10/hour')
horoscope_rate_limit = rate_limit(get_user_key, '100/hour')
birth_chart_rate_limit = rate_limit(get_user_key, '5/hour')
