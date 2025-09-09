from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
import json
import requests
from django.conf import settings
from .serializers import UserSerializer

try:
    from rest_framework_simplejwt.tokens import RefreshToken
    from rest_framework_simplejwt.views import TokenRefreshView
    HAS_JWT = True
except ImportError:
    HAS_JWT = False

try:
    from allauth.socialaccount.models import SocialAccount
    HAS_ALLAUTH = True
except ImportError:
    HAS_ALLAUTH = False


class SignupView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        try:
            username = request.data.get('username')
            password = request.data.get('password')
            email = request.data.get('email')
            if not username or not password:
                return Response({'error': 'username and password required'}, status=status.HTTP_400_BAD_REQUEST)
            if User.objects.filter(username=username).exists():
                return Response({'error': 'username already exists'}, status=status.HTTP_400_BAD_REQUEST)
            user = User.objects.create_user(username=username, password=password, email=email)
            data = {'user': UserSerializer(user).data}
            if HAS_JWT:
                refresh = RefreshToken.for_user(user)
                data.update({'access_token': str(refresh.access_token), 'refresh_token': str(refresh)})
            return Response(data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

class MobileOAuthView(APIView):
    """
    Handle OAuth authorization code from mobile app
    """
    permission_classes = [AllowAny]
    
    def post(self, request):
        """
        Exchange authorization code for tokens and user data
        Expected payload: {
            'provider': 'google|facebook|microsoft|apple|linkedin',
            'code': 'authorization_code',
            'redirect_uri': 'app_redirect_uri'
        }
        """
        try:
            provider = request.data.get('provider')
            code = request.data.get('code')
            redirect_uri = request.data.get('redirect_uri')
            
            if not provider or not code:
                return Response({
                    'error': 'Provider and authorization code are required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Exchange code for access token
            token_data = self.exchange_code_for_token(provider, code, redirect_uri)
            
            if not token_data or 'access_token' not in token_data:
                return Response({
                    'error': 'Failed to exchange code for access token'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Get user data using access token
            user_data = self.get_user_data_from_provider(
                provider, 
                token_data['access_token'],
                token_data.get('id_token')
            )
            
            if not user_data:
                return Response({
                    'error': 'Failed to get user data from provider'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Create or get user
            user = self.get_or_create_user(user_data, provider, token_data['access_token'])
            
            # Generate JWT tokens
            response_data = {
                'success': True,
                'user': UserSerializer(user).data,
            }
            
            if HAS_JWT:
                refresh = RefreshToken.for_user(user)
                access = refresh.access_token
                response_data.update({
                    'access_token': str(access),
                    'refresh_token': str(refresh),
                    'expires_in': access.payload.get('exp', 0) - access.payload.get('iat', 0)
                })
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Mobile OAuth failed: {str(e)}'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    def exchange_code_for_token(self, provider, code, redirect_uri):
        """Exchange authorization code for access token"""
        try:
            if provider == 'google':
                return self.exchange_google_code(code, redirect_uri)
            elif provider == 'microsoft':
                return self.exchange_microsoft_code(code, redirect_uri)
            elif provider == 'apple':
                return self.exchange_apple_code(code, redirect_uri)
            elif provider == 'instagram':
                return self.exchange_instagram_code(code, redirect_uri)
            else:
                return None
        except Exception as e:
            print(f"Token exchange error for {provider}: {e}")
            return None
    
    def exchange_google_code(self, code, redirect_uri):
        """Exchange Google authorization code for tokens"""
        try:
            data = {
                'client_id': settings.GOOGLE_OAUTH2_CLIENT_ID,
                'client_secret': settings.GOOGLE_OAUTH2_CLIENT_SECRET,
                'code': code,
                'grant_type': 'authorization_code',
                'redirect_uri': redirect_uri,
            }
            
            response = requests.post('https://oauth2.googleapis.com/token', data=data)
            
            if response.status_code == 200:
                return response.json()
            return None
        except Exception as e:
            print(f"Google token exchange error: {e}")
            return None
    
    def exchange_microsoft_code(self, code, redirect_uri):
        """Exchange Microsoft authorization code for tokens"""
        try:
            data = {
                'client_id': settings.MICROSOFT_CLIENT_ID,
                'client_secret': settings.MICROSOFT_CLIENT_SECRET,
                'code': code,
                'grant_type': 'authorization_code',
                'redirect_uri': redirect_uri,
                'scope': 'https://graph.microsoft.com/User.Read'
            }
            
            response = requests.post(
                'https://login.microsoftonline.com/common/oauth2/v2.0/token',
                data=data
            )
            
            if response.status_code == 200:
                return response.json()
            return None
        except Exception as e:
            print(f"Microsoft token exchange error: {e}")
            return None
    
    def exchange_apple_code(self, code, redirect_uri):
        """Exchange Apple authorization code for tokens"""
        try:
            # Apple Sign In requires JWT client assertion
            import jwt
            import time
            
            # Create client secret JWT
            headers = {
                'kid': settings.APPLE_KEY_ID,
                'alg': 'ES256'
            }
            
            payload = {
                'iss': settings.APPLE_TEAM_ID,
                'iat': int(time.time()),
                'exp': int(time.time()) + 3600,  # 1 hour
                'aud': 'https://appleid.apple.com',
                'sub': settings.APPLE_CLIENT_ID
            }
            
            client_secret = jwt.encode(
                payload, 
                settings.APPLE_PRIVATE_KEY.encode(), 
                algorithm='ES256', 
                headers=headers
            )
            
            data = {
                'client_id': settings.APPLE_CLIENT_ID,
                'client_secret': client_secret,
                'code': code,
                'grant_type': 'authorization_code',
                'redirect_uri': redirect_uri
            }
            
            response = requests.post(
                'https://appleid.apple.com/auth/token',
                data=data,
                headers={'Content-Type': 'application/x-www-form-urlencoded'}
            )
            
            if response.status_code == 200:
                return response.json()
            return None
        except Exception as e:
            print(f"Apple token exchange error: {e}")
            return None
    
    def exchange_instagram_code(self, code, redirect_uri):
        """Exchange Instagram authorization code for tokens"""
        try:
            data = {
                'client_id': settings.INSTAGRAM_CLIENT_ID,
                'client_secret': settings.INSTAGRAM_CLIENT_SECRET,
                'grant_type': 'authorization_code',
                'redirect_uri': redirect_uri,
                'code': code
            }
            
            response = requests.post(
                'https://api.instagram.com/oauth/access_token',
                data=data
            )
            
            if response.status_code == 200:
                return response.json()
            return None
        except Exception as e:
            print(f"Instagram token exchange error: {e}")
            return None
    
    def get_user_data_from_provider(self, provider_name, access_token, id_token=None):
        """Get user data from different OAuth providers"""
        try:
            if provider_name == 'google':
                return self.get_google_user_data(access_token, id_token)
            elif provider_name == 'facebook':
                return self.get_facebook_user_data(access_token)
            elif provider_name == 'microsoft':
                return self.get_microsoft_user_data(access_token)
            elif provider_name == 'linkedin':
                return self.get_linkedin_user_data(access_token)
            elif provider_name == 'apple':
                return self.get_apple_user_data(id_token)
            elif provider_name == 'instagram':
                return self.get_instagram_user_data(access_token)
            else:
                return None
        except Exception as e:
            print(f"Error getting user data from {provider_name}: {e}")
            return None
    
    def get_or_create_user(self, user_data, provider_name, access_token):
        """Create or get existing user"""
        try:
            # Try to find existing social account if allauth is available
            if HAS_ALLAUTH:
                try:
                    social_account = SocialAccount.objects.get(
                        provider=provider_name,
                        uid=user_data['provider_id']
                    )
                    return social_account.user
                except SocialAccount.DoesNotExist:
                    pass
            
            # Try to find user by email
            email = user_data.get('email')
            if email:
                try:
                    user = User.objects.get(email=email)
                except User.DoesNotExist:
                    # Create new user
                    user = User.objects.create_user(
                        username=email,  # Use email as username
                        email=email,
                        first_name=user_data.get('first_name', ''),
                        last_name=user_data.get('last_name', ''),
                    )
                    
                # Create social account if allauth is available
                if HAS_ALLAUTH:
                    SocialAccount.objects.get_or_create(
                        user=user,
                        provider=provider_name,
                        uid=user_data['provider_id'],
                        defaults={'extra_data': user_data}
                    )
                
                return user
            else:
                # No email provided, create user with provider ID
                username = f"{provider_name}_{user_data['provider_id']}"
                try:
                    user = User.objects.get(username=username)
                except User.DoesNotExist:
                    user = User.objects.create_user(
                        username=username,
                        first_name=user_data.get('first_name', ''),
                        last_name=user_data.get('last_name', ''),
                    )
                
                if HAS_ALLAUTH:
                    SocialAccount.objects.get_or_create(
                        user=user,
                        provider=provider_name,
                        uid=user_data['provider_id'],
                        defaults={'extra_data': user_data}
                    )
                
                return user
                
        except Exception as e:
            print(f"Error creating/getting user: {e}")
            raise e


class SocialLoginView(APIView):
    permission_classes = [AllowAny]
    
    def post(self, request):
        """
        Handle social login from frontend
        Expected payload: {
            'provider': 'google|facebook|microsoft|apple|linkedin|instagram',
            'access_token': 'token_from_frontend',
            'id_token': 'id_token_if_available' (optional)
        }
        """
        try:
            provider_name = request.data.get('provider')
            access_token = request.data.get('access_token')
            id_token = request.data.get('id_token')
            
            if not provider_name or not access_token:
                return Response({
                    'error': 'Provider and access_token are required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Get user data from provider
            user_data = self.get_user_data_from_provider(provider_name, access_token, id_token)
            
            if not user_data:
                return Response({
                    'error': 'Failed to get user data from provider'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Create or get user
            user = self.get_or_create_user(user_data, provider_name, access_token)
            
            # Generate JWT tokens if available
            response_data = {
                'success': True,
                'user': UserSerializer(user).data,
            }
            
            if HAS_JWT:
                refresh = RefreshToken.for_user(user)
                access = refresh.access_token
                response_data.update({
                    'access_token': str(access),
                    'refresh_token': str(refresh),
                })
            
            # Login the user
            login(request, user)
            
            return Response(response_data, status=status.HTTP_200_OK)
            
        except Exception as e:
            return Response({
                'error': f'Social login failed: {str(e)}'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    def get_user_data_from_provider(self, provider_name, access_token, id_token=None):
        """Get user data from different OAuth providers"""
        try:
            if provider_name == 'google':
                return self.get_google_user_data(access_token, id_token)
            elif provider_name == 'microsoft':
                return self.get_microsoft_user_data(access_token)
            elif provider_name == 'apple':
                return self.get_apple_user_data(id_token)
            elif provider_name == 'instagram':
                return self.get_instagram_user_data(access_token)
            else:
                return None
        except Exception as e:
            print(f"Error getting user data from {provider_name}: {e}")
            return None
    
    def get_google_user_data(self, access_token, id_token=None):
        """Get Google user data"""
        try:
            # First try with userinfo endpoint
            response = requests.get(
                'https://www.googleapis.com/oauth2/v2/userinfo',
                headers={'Authorization': f'Bearer {access_token}'}
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    'provider_id': data.get('id'),
                    'email': data.get('email'),
                    'first_name': data.get('given_name', ''),
                    'last_name': data.get('family_name', ''),
                    'name': data.get('name', ''),
                    'picture': data.get('picture', ''),
                    'provider': 'google'
                }
            
            # Fallback: try to decode id_token if available
            if id_token:
                try:
                    import jwt
                    decoded = jwt.decode(id_token, options={"verify_signature": False})
                    return {
                        'provider_id': decoded.get('sub'),
                        'email': decoded.get('email'),
                        'first_name': decoded.get('given_name', ''),
                        'last_name': decoded.get('family_name', ''),
                        'name': decoded.get('name', ''),
                        'picture': decoded.get('picture', ''),
                        'provider': 'google'
                    }
                except ImportError:
                    print("PyJWT not available for token decoding")
                except Exception as e:
                    print(f"Error decoding ID token: {e}")
                
            return None
        except Exception as e:
            print(f"Google user data error: {e}")
            return None
    
    def get_microsoft_user_data(self, access_token):
        """Get Microsoft user data"""
        try:
            response = requests.get(
                'https://graph.microsoft.com/v1.0/me',
                headers={'Authorization': f'Bearer {access_token}'}
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    'provider_id': data.get('id'),
                    'email': data.get('mail') or data.get('userPrincipalName'),
                    'first_name': data.get('givenName', ''),
                    'last_name': data.get('surname', ''),
                    'name': data.get('displayName', ''),
                    'picture': '',  # Microsoft Graph photo requires separate request
                    'provider': 'microsoft'
                }
            return None
        except Exception as e:
            print(f"Microsoft user data error: {e}")
            return None
    
    def get_apple_user_data(self, id_token):
        """Get Apple user data from ID token"""
        try:
            if not id_token:
                return None
                
            try:
                import jwt
                decoded = jwt.decode(id_token, options={"verify_signature": False})
                
                return {
                    'provider_id': decoded.get('sub'),
                    'email': decoded.get('email'),
                    'first_name': '',  # Apple doesn't provide name in token after first login
                    'last_name': '',
                    'name': '',
                    'picture': '',
                    'provider': 'apple'
                }
            except ImportError:
                print("PyJWT not available for Apple ID token decoding")
                return None
        except Exception as e:
            print(f"Apple user data error: {e}")
            return None
    
    def get_instagram_user_data(self, access_token):
        """Get Instagram user data using Basic Display API"""
        try:
            response = requests.get(
                f'https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token={access_token}'
            )
            
            if response.status_code == 200:
                data = response.json()
                return {
                    'provider_id': data.get('id'),
                    'email': '',  # Instagram Basic Display API doesn't provide email
                    'first_name': '',
                    'last_name': '',
                    'name': data.get('username', ''),
                    'picture': '',  # Would need additional API call to get profile picture
                    'provider': 'instagram'
                }
            return None
        except Exception as e:
            print(f"Instagram user data error: {e}")
            return None
    
    def get_or_create_user(self, user_data, provider_name, access_token):
        """Create or get existing user"""
        try:
            # Try to find existing social account if allauth is available
            if HAS_ALLAUTH:
                try:
                    social_account = SocialAccount.objects.get(
                        provider=provider_name,
                        uid=user_data['provider_id']
                    )
                    return social_account.user
                except SocialAccount.DoesNotExist:
                    pass
            
            # Try to find user by email
            email = user_data.get('email')
            if email:
                try:
                    user = User.objects.get(email=email)
                except User.DoesNotExist:
                    # Create new user
                    user = User.objects.create_user(
                        username=email,  # Use email as username
                        email=email,
                        first_name=user_data.get('first_name', ''),
                        last_name=user_data.get('last_name', ''),
                    )
                    
                # Create social account if allauth is available
                if HAS_ALLAUTH:
                    SocialAccount.objects.create(
                        user=user,
                        provider=provider_name,
                        uid=user_data['provider_id'],
                        extra_data=user_data
                    )
                
                return user
            else:
                # No email provided, create user with provider ID
                username = f"{provider_name}_{user_data['provider_id']}"
                user = User.objects.create_user(
                    username=username,
                    first_name=user_data.get('first_name', ''),
                    last_name=user_data.get('last_name', ''),
                )
                
                if HAS_ALLAUTH:
                    SocialAccount.objects.create(
                        user=user,
                        provider=provider_name,
                        uid=user_data['provider_id'],
                        extra_data=user_data
                    )
                
                return user
                
        except Exception as e:
            print(f"Error creating/getting user: {e}")
            raise e


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh_token')
            if refresh_token and HAS_JWT:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            logout(request)
            return Response({
                'success': True,
                'message': 'Successfully logged out'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)


class UserDetailView(APIView):
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    def patch(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RefreshTokenView(APIView):
    """Custom refresh token view"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        if not HAS_JWT:
            return Response({
                'error': 'JWT support not available'
            }, status=status.HTTP_501_NOT_IMPLEMENTED)
        
        try:
            from rest_framework_simplejwt.views import TokenRefreshView as BaseRefreshView
            view = BaseRefreshView()
            return view.post(request)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)


class DeleteAccountView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            user = request.user
            username = user.username
            user.delete()
            return Response({
                'success': True,
                'message': f'User {username} deleted'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)
