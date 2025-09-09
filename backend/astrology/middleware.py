"""
Security middleware for production environment.
"""
import logging
from django.http import JsonResponse
from django.core.exceptions import PermissionDenied
from rest_framework import status

logger = logging.getLogger(__name__)


class SecurityHeadersMiddleware:
    """Add security headers to all responses."""
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        
        # Security Headers
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-Frame-Options'] = 'DENY'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response['Permissions-Policy'] = (
            'camera=(), microphone=(), geolocation=(self), '
            'payment=(), usb=(), magnetometer=(), gyroscope=()'
        )
        
        return response


class ErrorHandlingMiddleware:
    """Handle errors gracefully in production."""
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        try:
            response = self.get_response(request)
            return response
        except Exception as e:
            logger.error(f"Unhandled error: {str(e)}", exc_info=True)
            
            return JsonResponse({
                'error': 'An unexpected error occurred. Please try again later.',
                'code': 'INTERNAL_ERROR'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def process_exception(self, request, exception):
        """Handle specific exceptions."""
        if isinstance(exception, PermissionDenied):
            return JsonResponse({
                'error': 'Permission denied',
                'code': 'PERMISSION_DENIED'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.error(f"Unhandled exception: {str(exception)}", exc_info=True)
        return None


class RequestLoggingMiddleware:
    """Log all API requests for monitoring."""
    
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Log request
        logger.info(f"API Request: {request.method} {request.path}")
        
        response = self.get_response(request)
        
        # Log response
        logger.info(f"API Response: {response.status_code}")
        
        return response
