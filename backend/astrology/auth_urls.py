from django.urls import path
from . import auth_views
from . import google_auth_views

app_name = 'auth'

urlpatterns = [
    path('signup/', auth_views.SignupView.as_view(), name='signup'),
    # Google OAuth Authentication (replaces Firebase)
    path('google-login/', google_auth_views.GoogleLoginView.as_view(), name='google_login'),
    path('google-config/', google_auth_views.google_config_check, name='google_config_check'),
    
    # Legacy OAuth endpoints (keep for backward compatibility)
    path('social-login/', auth_views.SocialLoginView.as_view(), name='social_login'),
    path('mobile-oauth/', auth_views.MobileOAuthView.as_view(), name='mobile_oauth'),
    
    # Common auth endpoints
    path('logout/', auth_views.LogoutView.as_view(), name='logout'),
    path('delete-account/', auth_views.DeleteAccountView.as_view(), name='delete_account'),
    path('user/', auth_views.UserDetailView.as_view(), name='user_detail'),
    path('refresh-token/', auth_views.RefreshTokenView.as_view(), name='refresh_token'),
]