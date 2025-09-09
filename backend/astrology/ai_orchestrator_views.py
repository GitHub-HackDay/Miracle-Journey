"""
Django Views for AI Agent Orchestration System
Implements RESTful API endpoints for spiritual AI agent orchestration
"""

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.utils.decorators import method_decorator
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
import json
import asyncio
import logging
from datetime import datetime
from typing import Dict, Any, Optional

from .ai_orchestrator import (
    spiritual_orchestrator,
    get_or_create_user_context,
    save_user_context,
    AgentType,
    OrchestrationStrategy,
    UserContext
)

logger = logging.getLogger(__name__)

@api_view(['POST'])
@permission_classes([AllowAny])
def spiritual_consultation(request):
    """
    Main endpoint for spiritual AI consultation
    
    POST /api/ai-agents/consultation/
    {
        "query": "What does my birth chart say about my career?",
        "user_id": "user123",
        "session_id": "session456",
        "user_context": {
            "birth_date": "1990-05-15",
            "birth_time": "14:30",
            "birth_location": "New York, NY",
            "name": "John Doe"
        },
        "requested_agents": ["astrology", "numerology"],
        "strategy": "collaborative"
    }
    """
    try:
        data = request.data
        
        # Extract required fields
        query = data.get('query')
        user_id = data.get('user_id', 'anonymous')
        session_id = data.get('session_id')
        
        if not query:
            return Response({
                'error': 'Query is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get or create user context
        user_context = get_or_create_user_context(user_id, session_id)
        
        # Update context with any new user data
        context_updates = data.get('user_context', {})
        if context_updates:
            for key, value in context_updates.items():
                if hasattr(user_context, key):
                    setattr(user_context, key, value)
        
        # Parse requested agents
        requested_agents = None
        if data.get('requested_agents'):
            try:
                requested_agents = [
                    AgentType(agent) for agent in data['requested_agents']
                ]
            except ValueError as e:
                return Response({
                    'error': f'Invalid agent type: {str(e)}'
                }, status=status.HTTP_400_BAD_REQUEST)
        
        # Parse orchestration strategy
        strategy = OrchestrationStrategy.ADAPTIVE
        if data.get('strategy'):
            try:
                strategy = OrchestrationStrategy(data['strategy'])
            except ValueError:
                pass  # Use default
        
        # Process the spiritual query using orchestration
        result = asyncio.run(spiritual_orchestrator.process_spiritual_query(
            query=query,
            user_context=user_context,
            strategy=strategy,
            requested_agents=requested_agents
        ))
        
        # Save updated context
        save_user_context(user_context)
        
        return Response({
            'success': True,
            'data': result,
            'session_id': user_context.session_id
        })
        
    except Exception as e:
        logger.error(f"Spiritual consultation error: {str(e)}")
        return Response({
            'error': 'Internal server error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def single_agent_query(request):
    """
    Endpoint for querying a single specific agent
    
    POST /api/ai-agents/single/
    {
        "agent_type": "astrology",
        "query": "What's my sun sign compatibility?",
        "user_id": "user123",
        "session_id": "session456",
        "user_context": {...}
    }
    """
    try:
        data = request.data
        
        agent_type_str = data.get('agent_type')
        query = data.get('query')
        user_id = data.get('user_id', 'anonymous')
        session_id = data.get('session_id')
        
        if not agent_type_str or not query:
            return Response({
                'error': 'Agent type and query are required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            agent_type = AgentType(agent_type_str)
        except ValueError:
            return Response({
                'error': f'Invalid agent type: {agent_type_str}'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Get user context
        user_context = get_or_create_user_context(user_id, session_id)
        
        # Update context with any new user data
        context_updates = data.get('user_context', {})
        if context_updates:
            for key, value in context_updates.items():
                if hasattr(user_context, key):
                    setattr(user_context, key, value)
        
        # Query single agent
        result = asyncio.run(spiritual_orchestrator.process_spiritual_query(
            query=query,
            user_context=user_context,
            strategy=OrchestrationStrategy.SEQUENTIAL,
            requested_agents=[agent_type]
        ))
        
        # Save updated context
        save_user_context(user_context)
        
        return Response({
            'success': True,
            'data': result,
            'session_id': user_context.session_id
        })
        
    except Exception as e:
        logger.error(f"Single agent query error: {str(e)}")
        return Response({
            'error': 'Internal server error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_user_context(request):
    """
    Get user's spiritual consultation context and history
    
    GET /api/ai-agents/context/?user_id=user123&session_id=session456
    """
    try:
        user_id = request.GET.get('user_id')
        session_id = request.GET.get('session_id')
        
        if not user_id:
            return Response({
                'error': 'User ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user_context = get_or_create_user_context(user_id, session_id)
        
        # Convert context to dict for JSON response
        context_dict = {
            'user_id': user_context.user_id,
            'session_id': user_context.session_id,
            'birth_date': user_context.birth_date,
            'birth_time': user_context.birth_time,
            'birth_location': user_context.birth_location,
            'name': user_context.name,
            'question_history': user_context.question_history,
            'agent_insights': user_context.agent_insights,
            'preferences': user_context.preferences,
            'created_at': user_context.created_at.isoformat() if user_context.created_at else None
        }
        
        return Response({
            'success': True,
            'data': context_dict
        })
        
    except Exception as e:
        logger.error(f"Get user context error: {str(e)}")
        return Response({
            'error': 'Internal server error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def update_user_context(request):
    """
    Update user's spiritual consultation context
    
    POST /api/ai-agents/context/update/
    {
        "user_id": "user123",
        "session_id": "session456",
        "birth_date": "1990-05-15",
        "birth_time": "14:30",
        "birth_location": "New York, NY",
        "name": "John Doe",
        "preferences": {...}
    }
    """
    try:
        data = request.data
        user_id = data.get('user_id')
        session_id = data.get('session_id')
        
        if not user_id:
            return Response({
                'error': 'User ID is required'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user_context = get_or_create_user_context(user_id, session_id)
        
        # Update context fields
        updatable_fields = ['birth_date', 'birth_time', 'birth_location', 'name', 'preferences']
        for field in updatable_fields:
            if field in data:
                setattr(user_context, field, data[field])
        
        # Save updated context
        save_user_context(user_context)
        
        return Response({
            'success': True,
            'message': 'User context updated successfully',
            'session_id': user_context.session_id
        })
        
    except Exception as e:
        logger.error(f"Update user context error: {str(e)}")
        return Response({
            'error': 'Internal server error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def list_available_agents(request):
    """
    List all available AI agents and their capabilities
    
    GET /api/ai-agents/list/
    """
    try:
        agents_info = {
            'astrology': {
                'name': 'Celestia',
                'description': 'Master astrologer specializing in natal charts, planetary influences, and cosmic guidance',
                'specialties': ['natal charts', 'planetary transits', 'compatibility', 'cosmic timing'],
                'related_agents': ['numerology', 'spiritual_coach']
            },
            'numerology': {
                'name': 'Pythagoras', 
                'description': 'Master numerologist who understands the sacred mathematics of existence',
                'specialties': ['life path numbers', 'destiny calculations', 'number vibrations', 'sacred geometry'],
                'related_agents': ['astrology', 'spiritual_coach']
            },
            'tarot': {
                'name': 'Luna',
                'description': 'Gifted tarot reader with deep intuitive wisdom',
                'specialties': ['tarot spreads', 'card interpretations', 'intuitive guidance', 'symbolic wisdom'],
                'related_agents': ['spiritual_coach', 'astrology']
            },
            'spiritual_coach': {
                'name': 'Sage',
                'description': 'Wise spiritual coach and guide for holistic wellness',
                'specialties': ['meditation', 'chakras', 'crystals', 'energy healing', 'spiritual development'],
                'related_agents': ['astrology', 'numerology', 'tarot']
            }
        }
        
        orchestration_strategies = [
            {
                'name': 'adaptive',
                'description': 'AI chooses the best strategy based on query and context'
            },
            {
                'name': 'sequential',
                'description': 'Agents work one at a time, sharing insights'
            },
            {
                'name': 'parallel',
                'description': 'All agents work simultaneously'
            },
            {
                'name': 'collaborative',
                'description': 'Agents collaborate and build upon each other\'s insights'
            }
        ]
        
        return Response({
            'success': True,
            'data': {
                'agents': agents_info,
                'orchestration_strategies': orchestration_strategies
            }
        })
        
    except Exception as e:
        logger.error(f"List agents error: {str(e)}")
        return Response({
            'error': 'Internal server error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    Health check endpoint for AI orchestration system
    
    GET /api/ai-agents/health/
    """
    try:
        # Basic health check
        system_status = {
            'status': 'healthy',
            'timestamp': datetime.now().isoformat(),
            'agents_available': len(spiritual_orchestrator.agents),
            'orchestration_system': 'operational'
        }
        
        return Response({
            'success': True,
            'data': system_status
        })
        
    except Exception as e:
        logger.error(f"Health check error: {str(e)}")
        return Response({
            'error': 'System unhealthy',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def list_available_agents(request):
    """
    List all available AI agents
    
    GET /api/ai-agents/list/
    """
    try:
        agents_info = []
        for agent_type in AgentType:
            agents_info.append({
                'type': agent_type.value,
                'name': agent_type.value.replace('_', ' ').title(),
                'description': f"Spiritual guidance from {agent_type.value.replace('_', ' ')} perspective"
            })
        
        return Response({
            'success': True,
            'data': {
                'agents': agents_info,
                'total_count': len(agents_info)
            }
        })
        
    except Exception as e:
        logger.error(f"List agents error: {str(e)}")
        return Response({
            'error': 'Failed to list agents',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_user_context(request):
    """
    Get user context information
    
    GET /api/ai-agents/context/?user_id=123&session_id=456
    """
    try:
        user_id = request.GET.get('user_id', 'anonymous')
        session_id = request.GET.get('session_id')
        
        user_context = get_or_create_user_context(user_id, session_id)
        
        return Response({
            'success': True,
            'data': {
                'user_id': user_context.user_id,
                'session_id': user_context.session_id,
                'birth_date': user_context.birth_date,
                'birth_time': user_context.birth_time,
                'birth_location': user_context.birth_location,
                'name': user_context.name,
                'created_at': user_context.created_at.isoformat() if user_context.created_at else None,
                'last_updated': user_context.last_updated.isoformat() if user_context.last_updated else None
            }
        })
        
    except Exception as e:
        logger.error(f"Get user context error: {str(e)}")
        return Response({
            'error': 'Failed to get user context',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['POST'])
@permission_classes([AllowAny])
def update_user_context(request):
    """
    Update user context information
    
    POST /api/ai-agents/context/update/
    {
        "user_id": "user123",
        "session_id": "session456",
        "birth_date": "1990-05-15",
        "birth_time": "14:30",
        "birth_location": "New York, NY",
        "name": "John Doe"
    }
    """
    try:
        data = request.data
        user_id = data.get('user_id', 'anonymous')
        session_id = data.get('session_id')
        
        user_context = get_or_create_user_context(user_id, session_id)
        
        # Update context fields
        if data.get('birth_date'):
            user_context.birth_date = data['birth_date']
        if data.get('birth_time'):
            user_context.birth_time = data['birth_time']
        if data.get('birth_location'):
            user_context.birth_location = data['birth_location']
        if data.get('name'):
            user_context.name = data['name']
        
        # Save updated context
        save_user_context(user_context)
        
        return Response({
            'success': True,
            'data': {
                'user_id': user_context.user_id,
                'session_id': user_context.session_id,
                'message': 'User context updated successfully'
            }
        })
        
    except Exception as e:
        logger.error(f"Update user context error: {str(e)}")
        return Response({
            'error': 'Failed to update user context',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
