"""
Mobile authentication views for OAuth and social login.
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
import json
import logging

logger = logging.getLogger(__name__)


@csrf_exempt
@require_http_methods(["POST", "GET"])
def mobile_oauth_callback(request):
    """
    Handle OAuth callback from mobile applications.
    
    This endpoint processes OAuth tokens from mobile apps and exchanges them
    for Django session tokens or JWT tokens.
    """
    try:
        if request.method == 'POST':
            data = json.loads(request.body) if request.body else {}
        else:
            data = request.GET.dict()
        
        provider = data.get('provider')
        access_token = data.get('access_token')
        
        if not provider or not access_token:
            return JsonResponse({
                'error': 'Missing required parameters: provider and access_token'
            }, status=400)
        
        logger.info(f"Mobile OAuth callback - Provider: {provider}")
        
        # TODO: Implement actual OAuth token validation and user creation/login
        # This is a placeholder implementation
        
        return JsonResponse({
            'message': 'OAuth callback received',
            'provider': provider,
            'status': 'success',
            'user': None,  # TODO: Return actual user data
            'token': None  # TODO: Return actual auth token
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON in request body'
        }, status=400)
    except Exception as e:
        logger.error(f"Mobile OAuth callback error: {e}")
        return JsonResponse({
            'error': 'Internal server error',
            'message': str(e)
        }, status=500)


@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def oauth_debug(request):
    """
    Debug endpoint for OAuth configuration and testing.
    
    Provides information about OAuth setup and configuration
    for debugging mobile authentication issues.
    """
    try:
        from django.conf import settings
        
        # Get OAuth configuration (without sensitive data)
        oauth_config = {
            'google': {
                'client_id': getattr(settings, 'GOOGLE_OAUTH2_CLIENT_ID', 'Not configured'),
                'has_secret': bool(getattr(settings, 'GOOGLE_OAUTH2_CLIENT_SECRET', False))
            },
            'microsoft': {
                'client_id': getattr(settings, 'MICROSOFT_CLIENT_ID', 'Not configured'),
                'has_secret': bool(getattr(settings, 'MICROSOFT_CLIENT_SECRET', False))
            },
            'apple': {
                'client_id': getattr(settings, 'APPLE_CLIENT_ID', 'Not configured'),
                'has_team_id': bool(getattr(settings, 'APPLE_TEAM_ID', False)),
                'has_key_id': bool(getattr(settings, 'APPLE_KEY_ID', False)),
                'has_private_key': bool(getattr(settings, 'APPLE_PRIVATE_KEY', False))
            },
            'instagram': {
                'client_id': getattr(settings, 'INSTAGRAM_CLIENT_ID', 'Not configured'),
                'has_secret': bool(getattr(settings, 'INSTAGRAM_CLIENT_SECRET', False))
            }
        }
        
        # Check AllAuth configuration
        allauth_providers = getattr(settings, 'SOCIALACCOUNT_PROVIDERS', {})
        
        debug_info = {
            'oauth_providers_configured': oauth_config,
            'allauth_providers': list(allauth_providers.keys()),
            'site_id': getattr(settings, 'SITE_ID', 'Not set'),
            'debug_mode': getattr(settings, 'DEBUG', False),
            'cors_allow_all': getattr(settings, 'CORS_ALLOW_ALL_ORIGINS', False),
            'allowed_hosts': getattr(settings, 'ALLOWED_HOSTS', [])
        }
        
        return Response({
            'status': 'OAuth debug info',
            'configuration': debug_info
        })
        
    except Exception as e:
        logger.error(f"OAuth debug error: {e}")
        return Response({
            'error': 'Failed to retrieve OAuth debug info',
            'message': str(e)
        }, status=500)


@api_view(['POST'])
@permission_classes([AllowAny])
def validate_social_token(request):
    """
    Validate a social media access token and return user information.
    
    This endpoint can be used to verify tokens from various social providers
    before creating or authenticating users.
    """
    try:
        data = request.data
        provider = data.get('provider')
        access_token = data.get('access_token')
        
        if not provider or not access_token:
            return Response({
                'error': 'Missing required parameters: provider and access_token'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # TODO: Implement token validation logic for different providers
        # This would involve making requests to provider APIs to validate tokens
        
        logger.info(f"Token validation request - Provider: {provider}")
        
        # Placeholder response
        return Response({
            'valid': False,  # TODO: Return actual validation result
            'provider': provider,
            'user_info': None,  # TODO: Return user info from provider
            'message': 'Token validation not yet implemented'
        })
        
    except Exception as e:
        logger.error(f"Token validation error: {e}")
        return Response({
            'error': 'Token validation failed',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
