"""
Mytreya Django REST API Endpoints

This module implements the Django REST API endpoints for the Mytreya AI agent,
providing conversational spiritual guidance and knowledge retrieval.
"""

import json
import logging
from typing import Dict, Any
from datetime import datetime
from django.http import JsonResponse, StreamingHttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth.decorators import login_required
from django.utils.decorators import method_decorator
from django.views import View
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import asyncio
import json

from .mytreya_agent import MytreyaAgent, UserContext
from .models import User, BirthChart, VimshottariDasha

logger = logging.getLogger(__name__)


class MytreyaAPIView(View):
    """Base view for Mytreya API endpoints."""
    
    def __init__(self):
        super().__init__()
        self.agent = MytreyaAgent()
    
    def get_user_context(self, user) -> UserContext:
        """Build user context from Django user model."""
        try:
            # Get birth chart
            birth_chart = None
            try:
                chart = BirthChart.objects.get(user=user)
                birth_chart = {
                    "sun_sign": chart.sun_sign,
                    "moon_sign": chart.moon_sign,
                    "ascendant": chart.ascendant,
                    "birth_date": chart.birth_date.isoformat() if chart.birth_date else None,
                    "birth_time": chart.birth_time.isoformat() if chart.birth_time else None,
                    "birth_location": {
                        "latitude": float(chart.latitude) if chart.latitude else None,
                        "longitude": float(chart.longitude) if chart.longitude else None,
                        "city": chart.city,
                        "country": chart.country
                    }
                }
            except BirthChart.DoesNotExist:
                pass
            
            # Get current dasha
            current_dasha = None
            try:
                dasha = VimshottariDasha.objects.filter(
                    user=user,
                    start_date__lte=datetime.now().date(),
                    end_date__gte=datetime.now().date()
                ).first()
                
                if dasha:
                    current_dasha = {
                        "current_period": f"{dasha.planet} {dasha.level}",
                        "start_date": dasha.start_date.isoformat(),
                        "end_date": dasha.end_date.isoformat(),
                        "planet": dasha.planet,
                        "level": dasha.level
                    }
            except Exception as e:
                logger.warning(f"Could not fetch dasha for user {user.id}: {e}")
            
            # Get user preferences
            preferences = {
                "timezone": getattr(user, 'timezone', 'UTC'),
                "language": getattr(user, 'language', 'en'),
                "spiritual_interests": getattr(user, 'spiritual_interests', [])
            }
            
            return UserContext(
                user_id=str(user.id),
                birth_chart=birth_chart,
                current_dasha=current_dasha,
                preferences=preferences
            )
            
        except Exception as e:
            logger.error(f"Failed to build user context: {e}")
            return UserContext(user_id=str(user.id))


@method_decorator(csrf_exempt, name='dispatch')
@method_decorator(login_required, name='dispatch')
class MytreyaAskView(MytreyaAPIView):
    """Handle conversational queries to Mytreya agent."""
    
    async def post(self, request):
        """Process a question for Mytreya."""
        try:
            data = json.loads(request.body)
            question = data.get('question', '').strip()
            
            if not question:
                return JsonResponse({
                    'error': 'Question is required'
                }, status=400)
            
            # Get user context
            user_context = self.get_user_context(request.user)
            
            # Process query with Mytreya agent
            result = await self.agent.process_query(question, user_context)
            
            # Log the interaction
            logger.info(f"Mytreya query from user {request.user.id}: {question[:100]}...")
            
            return JsonResponse({
                'response': result['response'],
                'sources': result['sources'],
                'entities': result['entities'],
                'community_reports': result['community_reports'],
                'timestamp': result['timestamp'],
                'success': True
            })
            
        except json.JSONDecodeError:
            return JsonResponse({
                'error': 'Invalid JSON in request body'
            }, status=400)
        except Exception as e:
            logger.error(f"Mytreya ask endpoint error: {e}")
            return JsonResponse({
                'error': 'Internal server error',
                'message': str(e)
            }, status=500)
    
    def dispatch(self, request, *args, **kwargs):
        """Handle async dispatch for Django view."""
        if request.method == 'POST':
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                return loop.run_until_complete(self.post(request))
            finally:
                loop.close()
        return super().dispatch(request, *args, **kwargs)


@method_decorator(csrf_exempt, name='dispatch')
@method_decorator(login_required, name='dispatch')
class MytreyaStreamView(MytreyaAPIView):
    """Handle streaming responses from Mytreya agent."""
    
    async def post(self, request):
        """Stream Mytreya response in real-time."""
        try:
            data = json.loads(request.body)
            question = data.get('question', '').strip()
            
            if not question:
                return JsonResponse({
                    'error': 'Question is required'
                }, status=400)
            
            # Get user context
            user_context = self.get_user_context(request.user)
            
            async def stream_generator():
                """Generate streaming response."""
                try:
                    # Get knowledge context first
                    knowledge_context = await self.agent._retrieve_knowledge(question)
                    
                    # Send initial context
                    yield f"data: {json.dumps({'type': 'context', 'entities': len(knowledge_context.get('entities', []))})}\n\n"
                    
                    # Build messages
                    messages = await self.agent._build_prompt(question, knowledge_context, user_context)
                    
                    # Stream LLM response
                    response = ""
                    async for chunk in self.agent.llm_client.generate_response(messages, stream=True):
                        response += chunk
                        yield f"data: {json.dumps({'type': 'content', 'chunk': chunk})}\n\n"
                    
                    # Send final sources
                    formatted_response = self.agent._format_response(response, knowledge_context)
                    yield f"data: {json.dumps({'type': 'sources', 'sources': formatted_response['sources']})}\n\n"
                    
                    # End stream
                    yield "data: [DONE]\n\n"
                    
                except Exception as e:
                    logger.error(f"Streaming error: {e}")
                    yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
            
            response = StreamingHttpResponse(
                stream_generator(),
                content_type='text/event-stream'
            )
            response['Cache-Control'] = 'no-cache'
            response['Connection'] = 'keep-alive'
            return response
            
        except Exception as e:
            logger.error(f"Mytreya stream endpoint error: {e}")
            return JsonResponse({
                'error': 'Internal server error'
            }, status=500)
    
    def dispatch(self, request, *args, **kwargs):
        """Handle async dispatch for Django view."""
        if request.method == 'POST':
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                return loop.run_until_complete(self.post(request))
            finally:
                loop.close()
        return super().dispatch(request, *args, **kwargs)


@method_decorator(login_required, name='dispatch')
class MytreyaDarshanView(MytreyaAPIView):
    """Handle daily darshan (spiritual teaching) requests."""
    
    async def get(self, request):
        """Get daily darshan for the user."""
        try:
            # Get user context
            user_context = self.get_user_context(request.user)
            
            # Generate daily darshan
            darshan = await self.agent.get_daily_darshan(user_context)
            
            return JsonResponse({
                'darshan': darshan['darshan'],
                'source_community': darshan['source_community'],
                'date': darshan['date'],
                'success': True
            })
            
        except Exception as e:
            logger.error(f"Daily darshan endpoint error: {e}")
            return JsonResponse({
                'error': 'Internal server error',
                'message': str(e)
            }, status=500)
    
    def dispatch(self, request, *args, **kwargs):
        """Handle async dispatch for Django view."""
        if request.method == 'GET':
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                return loop.run_until_complete(self.get(request))
            finally:
                loop.close()
        return super().dispatch(request, *args, **kwargs)


@method_decorator(login_required, name='dispatch')
class MytreyaTopicsView(MytreyaAPIView):
    """Handle spiritual topics browsing."""
    
    async def get(self, request):
        """Get available spiritual topics."""
        try:
            # Get available topics from agent
            topics = await self.agent.get_available_topics()
            
            return JsonResponse({
                'topics': topics,
                'count': len(topics),
                'success': True
            })
            
        except Exception as e:
            logger.error(f"Topics endpoint error: {e}")
            return JsonResponse({
                'error': 'Internal server error',
                'message': str(e)
            }, status=500)
    
    def dispatch(self, request, *args, **kwargs):
        """Handle async dispatch for Django view."""
        if request.method == 'GET':
            loop = asyncio.new_event_loop()
            asyncio.set_event_loop(loop)
            try:
                return loop.run_until_complete(self.get(request))
            finally:
                loop.close()
        return super().dispatch(request, *args, **kwargs)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mytreya_status(request):
    """Get Mytreya system status and statistics."""
    try:
        agent = MytreyaAgent()
        
        # Get knowledge base statistics
        stats = agent.weaviate_client.get_collection_stats()
        
        # System status
        status_info = {
            'status': 'active',
            'knowledge_base': {
                'entities': stats.get('KnowledgeEntities', 0),
                'relationships': stats.get('KnowledgeRelationships', 0),
                'community_reports': stats.get('CommunityReports', 0)
            },
            'llm_model': agent.llm_client.model,
            'api_base': agent.llm_client.api_base,
            'timestamp': datetime.utcnow().isoformat()
        }
        
        agent.close()
        
        return Response(status_info, status=status.HTTP_200_OK)
        
    except Exception as e:
        logger.error(f"Status endpoint error: {e}")
        return Response({
            'status': 'error',
            'message': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# URL patterns for inclusion in Django urls.py
from django.urls import path

mytreya_urlpatterns = [
    path('api/mytreya/ask/', MytreyaAskView.as_view(), name='mytreya_ask'),
    path('api/mytreya/stream/', MytreyaStreamView.as_view(), name='mytreya_stream'),
    path('api/mytreya/darshan/', MytreyaDarshanView.as_view(), name='mytreya_darshan'),
    path('api/mytreya/topics/', MytreyaTopicsView.as_view(), name='mytreya_topics'),
    path('api/mytreya/status/', mytreya_status, name='mytreya_status'),
]


# Middleware for handling CORS for Mytreya endpoints
class MytreyaCORSMiddleware:
    """CORS middleware specifically for Mytreya API endpoints."""
    
    def __init__(self, get_response):
        self.get_response = get_response
    
    def __call__(self, request):
        # Handle preflight requests
        if request.method == 'OPTIONS' and '/api/mytreya/' in request.path:
            response = JsonResponse({})
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
            return response
        
        response = self.get_response(request)
        
        # Add CORS headers to Mytreya API responses
        if '/api/mytreya/' in request.path:
            response['Access-Control-Allow-Origin'] = '*'
            response['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS'
            response['Access-Control-Allow-Headers'] = 'Content-Type, Authorization'
        
        return response


# Example usage and testing
def test_mytreya_api():
    """Test function for Mytreya API endpoints."""
    import requests
    
    base_url = "http://localhost:8000"
    
    # Test endpoints (requires authentication)
    test_cases = [
        {
            'endpoint': '/api/mytreya/status/',
            'method': 'GET',
            'description': 'Get system status'
        },
        {
            'endpoint': '/api/mytreya/topics/',
            'method': 'GET', 
            'description': 'Get available topics'
        },
        {
            'endpoint': '/api/mytreya/darshan/',
            'method': 'GET',
            'description': 'Get daily darshan'
        },
        {
            'endpoint': '/api/mytreya/ask/',
            'method': 'POST',
            'data': {'question': 'What is meditation?'},
            'description': 'Ask a question'
        }
    ]
    
    print("Mytreya API Test Cases:")
    print("Note: These require authentication tokens")
    
    for test in test_cases:
        print(f"\n{test['description']}:")
        print(f"  {test['method']} {base_url}{test['endpoint']}")
        if 'data' in test:
            print(f"  Data: {test['data']}")


if __name__ == "__main__":
    test_mytreya_api()
