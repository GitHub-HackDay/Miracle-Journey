"""
URL Configuration for AI Agent Orchestration API
"""

from django.urls import path
from . import ai_orchestrator_views

app_name = 'ai_orchestrator'

urlpatterns = [
    # Main orchestration endpoint
    path('consultation/', ai_orchestrator_views.spiritual_consultation, name='spiritual_consultation'),
    
    # Single agent query
    path('single/', ai_orchestrator_views.single_agent_query, name='single_agent_query'),
    
    # User context management
    path('context/', ai_orchestrator_views.get_user_context, name='get_user_context'),
    path('context/update/', ai_orchestrator_views.update_user_context, name='update_user_context'),
    
    # System information
    path('list/', ai_orchestrator_views.list_available_agents, name='list_available_agents'),
    path('health/', ai_orchestrator_views.health_check, name='health_check'),
]
