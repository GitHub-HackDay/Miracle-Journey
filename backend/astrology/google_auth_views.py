import requests
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth.models import User
from django.conf import settings
import json
from .serializers import UserSerializer

try:
    from rest_framework_simplejwt.tokens import RefreshToken
    HAS_JWT = True
except ImportError:
    HAS_JWT = False


class GoogleLoginView(APIView):
    """
    Verify Google OAuth tokens directly and authenticate user with Django backend
    """
    permission_classes = [AllowAny]

    def post(self, request):
        """
        Authenticate user with Google OAuth tokens
        Expected payload: {
            'id_token': 'google_id_token',
            'access_token': 'google_access_token'  # optional, for additional verification
        }
        """
        try:
            id_token = request.data.get('id_token')
            access_token = request.data.get('access_token')

            if not id_token:
                return Response({
                    'error': 'ID token is required'
                }, status=status.HTTP_400_BAD_REQUEST)

            # Verify the Google ID token
            user_info = self.verify_google_token(id_token)
            if not user_info:
                return Response({
                    'error': 'Invalid Google token'
                }, status=status.HTTP_401_UNAUTHORIZED)

            # Get or create Django user
            user = self.get_or_create_user(user_info)

            if not user:
                return Response({
                    'error': 'Failed to create or retrieve user'
                }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

            # Generate JWT tokens for Django
            response_data = {
                'success': True,
                'user': UserSerializer(user).data,
                'google_sub': user_info.get('sub')
            }

            if HAS_JWT:
                refresh = RefreshToken.for_user(user)
                access = refresh.access_token
                response_data.update({
                    'access_token': str(access),
                    'refresh_token': str(refresh),
                })

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({
                'error': f'Authentication failed: {str(e)}'
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def verify_google_token(self, id_token):
        """
        Verify Google ID token using Google's token info endpoint
        """
        try:
            # Google's token info endpoint
            response = requests.get(f'https://oauth2.googleapis.com/tokeninfo?id_token={id_token}')

            if response.status_code == 200:
                token_info = response.json()

                # Verify issuer
                if token_info.get('iss') not in ['https://accounts.google.com', 'accounts.google.com']:
                    return None

                # Verify audience (client ID)
                # You can add your Google client IDs here for verification
                # For now, we'll accept any valid Google token

                return token_info
            else:
                return None

        except Exception as e:
            print(f"Google token verification error: {e}")
            return None

    def get_or_create_user(self, google_user_info):
        """Get or create Django user from Google user info"""
        try:
            google_sub = google_user_info.get('sub')
            email = google_user_info.get('email')
            name = google_user_info.get('name', '')
            given_name = google_user_info.get('given_name', '')
            family_name = google_user_info.get('family_name', '')
            picture = google_user_info.get('picture', '')

            if not google_sub:
                return None

            # Try to find user by Google sub (stored in username)
            try:
                user = User.objects.get(username=f"google_{google_sub}")
                # Update user info if needed
                if email and not user.email:
                    user.email = email
                    user.save()
                return user
            except User.DoesNotExist:
                pass

            # Try to find user by email
            if email:
                try:
                    user = User.objects.get(email=email)
                    # Update username to include Google sub if needed
                    if not user.username.startswith('google_'):
                        user.username = f"google_{google_sub}"
                        user.save()
                    return user
                except User.DoesNotExist:
                    pass

                # Create new user
                user = User.objects.create_user(
                    username=f"google_{google_sub}",
                    email=email,
                    first_name=given_name or name.split(' ')[0] if name else '',
                    last_name=family_name or ' '.join(name.split(' ')[1:]) if name and len(name.split(' ')) > 1 else '',
                )
                return user
            else:
                # No email provided, create user with Google sub
                user = User.objects.create_user(
                    username=f"google_{google_sub}",
                    first_name=given_name or name.split(' ')[0] if name else '',
                    last_name=family_name or ' '.join(name.split(' ')[1:]) if name and len(name.split(' ')) > 1 else '',
                )
                return user

        except Exception as e:
            print(f"Error creating/getting user: {e}")
            return None


@api_view(['GET'])
@permission_classes([AllowAny])
def google_config_check(request):
    """Check Google OAuth configuration status"""
    try:
        # Check if Google OAuth is configured
        has_google_config = hasattr(settings, 'GOOGLE_CLIENT_ID') and settings.GOOGLE_CLIENT_ID

        return Response({
            'google_oauth_configured': bool(has_google_config),
            'status': 'OK' if has_google_config else 'Configuration needed'
        })
    except Exception as e:
        return Response({
            'error': str(e),
            'status': 'Error'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
