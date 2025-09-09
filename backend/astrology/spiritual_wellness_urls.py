from django.urls import path
from . import spiritual_wellness_views

urlpatterns = [
    # Messages to Universe
    path('', spiritual_wellness_views.MessageToUniverseView.as_view(), name='messages-to-universe'),
    path('<int:message_id>/bless/', spiritual_wellness_views.bless_universe_message, name='bless-message'),
    path('universe-message/', spiritual_wellness_views.UniverseMessageView.as_view(), name='universe-message'),
    
    # Mood Tracking
    path('mood-tracker/', spiritual_wellness_views.MoodTrackerView.as_view(), name='mood-tracker'),
    
    # Spiritual Journal
    path('journal/', spiritual_wellness_views.SpiritualJournalView.as_view(), name='spiritual-journal'),
    
    # AI Rituals
    path('rituals/', spiritual_wellness_views.AIRitualView.as_view(), name='ai-rituals'),
    path('rituals/<int:ritual_id>/complete/', spiritual_wellness_views.complete_ritual, name='complete-ritual'),
    
    # Wellness Recommendations
    path('wellness/', spiritual_wellness_views.WellnessRecommendationView.as_view(), name='wellness-recommendations'),
    
    # Current Dasha Overview
    path('current-dasha/', spiritual_wellness_views.get_current_dasha_overview, name='current-dasha-overview'),
]
