from django.urls import path, include
from . import views
from . import newsletter_views
# from . import mongo_views  # Temporarily disabled due to mongoengine compatibility issue
from . import mobile_auth_views

urlpatterns = [
    # AI Agent Orchestration System
    path('ai-agents/', include('astrology.ai_orchestrator_urls')),
    
    # User and Authentication
    path('user/', views.UserProfileView.as_view(), name='user-profile'),
    
    # Mobile OAuth endpoints
    path('auth/mobile-oauth/', mobile_auth_views.mobile_oauth_callback, name='mobile-oauth-callback'),
    path('auth/oauth-debug/', mobile_auth_views.oauth_debug, name='oauth-debug'),
    
    # Birth Data and Charts (Django models - for backward compatibility)
    path('birth-data/', views.BirthDataListCreateView.as_view(), name='birth-data-list-create'),
    path('birth-chart/', views.BirthChartView.as_view(), name='birth-chart'),
    path('birth-chart-public/', views.generate_birth_chart_public, name='birth-chart-public'),
    path('dasha-system/', views.DashaSystemView.as_view(), name='dasha-system'),
    
    # MongoDB-based Birth Charts (new endpoints) - temporarily disabled
    # path('mongo/birth-chart/', mongo_views.create_birth_chart, name='mongo-birth-chart-create'),
    # path('mongo/birth-chart/<str:chart_id>/', mongo_views.get_birth_chart, name='mongo-birth-chart-get'),
    # path('mongo/newsletter/subscribe/', mongo_views.subscribe_newsletter, name='mongo-newsletter-subscribe'),
    # path('mongo/health/', mongo_views.health_check_mongodb, name='mongo-health-check'),
    
    # Horoscope and Predictions
    path('horoscope/daily/', views.get_daily_horoscope, name='daily-horoscope'),
    path('compatibility/', views.get_zodiac_compatibility, name='zodiac-compatibility'),
    path('transits/', views.get_planetary_transits, name='planetary-transits'),
    path('moon-phase/', views.get_moon_phase, name='moon-phase'),
    path('lucky-numbers/', views.get_lucky_numbers, name='lucky-numbers'),
    
    # AI Chat
    path('ai-chat/', views.ai_chat_message, name='ai-chat'),
    
    # Newsletter
    path('newsletter/subscribe', newsletter_views.subscribe_to_newsletter, name='newsletter-subscribe'),
    path('newsletter/health', newsletter_views.newsletter_health_check, name='newsletter-health'),
    path('newsletter/unsubscribe/<str:token>', newsletter_views.unsubscribe, name='newsletter-unsubscribe'),
    
    # Spiritual Wellness Features
    path('messages-to-universe/', include('astrology.spiritual_wellness_urls')),
    
    
    # Utilities
    path('health/', views.health_check, name='health-check'),
]
