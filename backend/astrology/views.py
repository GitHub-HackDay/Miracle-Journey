from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model

User = get_user_model()
from django.utils import timezone
from django.conf import settings
from django.db import connection
from django.core.cache import cache
from django_ratelimit.decorators import ratelimit
import requests
import json
import random
import logging
from datetime import datetime, time, timedelta

logger = logging.getLogger(__name__)

from .models import BirthData, BirthChart, VimshottariDasha, DashaSystem
from .serializers import (
    UserSerializer, BirthDataSerializer, BirthChartSerializer,
    BirthChartCreateSerializer, VimshottariDashaSerializer, DashaSystemSerializer
)
from .astrology_service import AstrologyService
from .enhanced_astrology_service import EnhancedAstrologyService


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """
    Comprehensive health check for production monitoring.
    """
    health_status = {
        'status': 'healthy',
        'timestamp': timezone.now().isoformat(),
        'services': {}
    }
    
    # Check database connection
    try:
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1')
        health_status['services']['database'] = 'healthy'
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
        health_status['services']['database'] = 'unhealthy'
        health_status['status'] = 'degraded'
    
    # Check cache connection
    try:
        cache.set('health_check', 'test', 10)
        cache.get('health_check')
        health_status['services']['cache'] = 'healthy'
    except Exception as e:
        logger.error(f"Cache health check failed: {e}")
        health_status['services']['cache'] = 'unhealthy'
        health_status['status'] = 'degraded'
    
    # Check astrology service
    try:
        test_date = datetime(1990, 1, 1)
        AstrologyService.get_zodiac_sign(test_date)
        health_status['services']['astrology'] = 'healthy'
    except Exception as e:
        logger.error(f"Astrology service health check failed: {e}")
        health_status['services']['astrology'] = 'unhealthy'
        health_status['status'] = 'degraded'
    
    response_status = status.HTTP_200_OK if health_status['status'] == 'healthy' else status.HTTP_503_SERVICE_UNAVAILABLE
    return Response(health_status, status=response_status)


class UserProfileView(APIView):
    """Get current user profile"""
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


class BirthDataListCreateView(generics.ListCreateAPIView):
    """List and create birth data"""
    serializer_class = BirthDataSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return BirthData.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


@api_view(['POST'])
@permission_classes([AllowAny])
def generate_birth_chart_public(request):
    """Generate birth chart without authentication (for testing)"""
    birth_date_str = request.data.get('birth_date')
    birth_time_str = request.data.get('birth_time')
    birth_place = request.data.get('birth_place')
    
    if not all([birth_date_str, birth_time_str, birth_place]):
        return Response({
            'error': 'Missing required fields: birth_date, birth_time, birth_place'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        # Parse date and time
        from datetime import datetime
        birth_date = datetime.strptime(birth_date_str, '%Y-%m-%d').date()
        birth_time = datetime.strptime(birth_time_str, '%H:%M:%S').time()
        
        # Create temporary birth data object
        class TempBirthData:
            def __init__(self, birth_date, birth_time, birth_place):
                self.birth_date = birth_date
                self.birth_time = birth_time
                self.birth_place = birth_place
                self.latitude = None
                self.longitude = None
                self.timezone = None
        
        birth_data = TempBirthData(birth_date, birth_time, birth_place)
        
        # Generate chart using astrology service
        astrology_service = AstrologyService()
        chart_data = astrology_service.generate_birth_chart(birth_data)
        
        return Response(chart_data, status=status.HTTP_200_OK)
        
    except ValueError as e:
        return Response({
            'error': f'Invalid date/time format: {str(e)}. Use YYYY-MM-DD for date and HH:MM:SS for time'
        }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        return Response({
            'error': f'Failed to generate birth chart: {str(e)}'
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class BirthChartView(APIView):
    """Generate and retrieve birth charts"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Generate a new birth chart"""
        serializer = BirthChartCreateSerializer(data=request.data)
        if serializer.is_valid():
            # Create or get birth data
            birth_data, created = BirthData.objects.get_or_create(
                user=request.user,
                birth_date=serializer.validated_data['birth_date'],
                birth_time=serializer.validated_data['birth_time'],
                birth_place=serializer.validated_data['birth_place'],
                defaults={
                    'latitude': serializer.validated_data.get('latitude', 0),
                    'longitude': serializer.validated_data.get('longitude', 0),
                    'timezone': serializer.validated_data.get('timezone', 'UTC'),
                }
            )
            
            # Generate chart using astrology service
            astrology_service = AstrologyService()
            chart_data = astrology_service.generate_birth_chart(birth_data)
            
            # Create or update birth chart
            birth_chart, created = BirthChart.objects.update_or_create(
                birth_data=birth_data,
                defaults=chart_data
            )
            
            serializer = BirthChartSerializer(birth_chart)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    def get(self, request):
        """Get user's birth charts"""
        charts = BirthChart.objects.filter(birth_data__user=request.user)
        serializer = BirthChartSerializer(charts, many=True)
        return Response(serializer.data)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_daily_horoscope(request):
    """Get daily horoscope for a zodiac sign"""
    sign = request.GET.get('sign', '').lower()
    date_str = request.GET.get('date', timezone.now().date().isoformat())
    
    if not sign:
        return Response({'error': 'Zodiac sign is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Validate zodiac sign
    valid_signs = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
                   'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']
    
    if sign not in valid_signs:
        return Response({'error': 'Invalid zodiac sign'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Generate horoscope using astrology service
    astrology_service = AstrologyService()
    horoscope = astrology_service.get_daily_horoscope(sign, date_str)
    
    return Response({
        'sign': sign.capitalize(),
        'date': date_str,
        'horoscope': horoscope,
        'generated_at': timezone.now().isoformat()
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def ai_chat_message(request):
    """Handle AI chat messages"""
    message = request.data.get('message', '')
    user_birth_data = None
    
    # Get user's birth data if available
    try:
        user_birth_data = BirthData.objects.filter(user=request.user).first()
    except BirthData.DoesNotExist:
        pass
    
    if not message:
        return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Generate AI response using astrology service
    astrology_service = AstrologyService()
    response_message = astrology_service.generate_ai_response(message, user_birth_data)
    
    return Response({
        'message': response_message,
        'timestamp': timezone.now().isoformat()
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def get_zodiac_compatibility(request):
    """Get compatibility between two zodiac signs"""
    sign1 = request.GET.get('sign1', '').lower()
    sign2 = request.GET.get('sign2', '').lower()
    
    if not sign1 or not sign2:
        return Response({'error': 'Both zodiac signs are required'}, status=status.HTTP_400_BAD_REQUEST)
    
    astrology_service = AstrologyService()
    compatibility = astrology_service.get_zodiac_compatibility(sign1, sign2)
    
    return Response(compatibility)


@api_view(['GET'])
@permission_classes([AllowAny])
def get_planetary_transits(request):
    """Get current planetary transits and events"""
    date_str = request.GET.get('date', timezone.now().date().isoformat())
    
    astrology_service = AstrologyService()
    transits = astrology_service.get_planetary_transits(date_str)
    
    return Response({
        'date': date_str,
        'transits': transits,
        'generated_at': timezone.now().isoformat()
    })


class DashaSystemView(APIView):
    """Vimshottari Dasha system calculations"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """Get user's dasha system"""
        try:
            birth_chart = BirthChart.objects.get(birth_data__user=request.user)
            dasha_system = DashaSystem.objects.get(birth_chart=birth_chart)
            serializer = DashaSystemSerializer(dasha_system)
            return Response(serializer.data)
        except (BirthChart.DoesNotExist, DashaSystem.DoesNotExist):
            return Response({'error': 'No birth chart or dasha system found'}, 
                          status=status.HTTP_404_NOT_FOUND)
    
    def post(self, request):
        """Calculate dasha system for user's birth chart"""
        try:
            birth_chart = BirthChart.objects.get(birth_data__user=request.user)
            astrology_service = AstrologyService()
            dasha_data = astrology_service.calculate_vimshottari_dasha(birth_chart)
            
            dasha_system, created = DashaSystem.objects.update_or_create(
                birth_chart=birth_chart,
                defaults=dasha_data
            )
            
            serializer = DashaSystemSerializer(dasha_system)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        except BirthChart.DoesNotExist:
            return Response({'error': 'No birth chart found. Please create one first.'}, 
                          status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def health_check(request):
    """API health check endpoint"""
    return Response({
        'status': 'healthy',
        'timestamp': timezone.now().isoformat(),
        'version': '1.0.0'
    })


# Additional utility endpoints
@api_view(['GET'])
@permission_classes([AllowAny])
def get_moon_phase(request):
    """Get current moon phase"""
    date_str = request.GET.get('date', timezone.now().date().isoformat())
    
    astrology_service = AstrologyService()
    moon_phase = astrology_service.get_moon_phase(date_str)
    
    return Response({
        'date': date_str,
        'moon_phase': moon_phase,
        'generated_at': timezone.now().isoformat()
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def get_lucky_numbers(request):
    """Get lucky numbers for a zodiac sign"""
    sign = request.GET.get('sign', '').lower()
    date_str = request.GET.get('date', timezone.now().date().isoformat())
    
    if not sign:
        return Response({'error': 'Zodiac sign is required'}, status=status.HTTP_400_BAD_REQUEST)
    
    astrology_service = AstrologyService()
    lucky_data = astrology_service.get_lucky_numbers_and_colors(sign, date_str)
    
    return Response({
        'sign': sign.capitalize(),
        'date': date_str,
        **lucky_data,
        'generated_at': timezone.now().isoformat()
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_dasha_overview(request):
    """
    Get comprehensive current dasha overview for authenticated user.
    """
    try:
        birth_data = BirthData.objects.get(user=request.user)
        birth_chart = BirthChart.objects.get(user=request.user)
        
        enhanced_service = EnhancedAstrologyService()
        dasha_overview = enhanced_service.get_current_dasha_overview(birth_chart)
        
        return Response(dasha_overview)
        
    except BirthData.DoesNotExist:
        return Response(
            {'error': 'Birth data not found. Please complete your birth chart first.'},
            status=status.HTTP_404_NOT_FOUND
        )
    except BirthChart.DoesNotExist:
        return Response(
            {'error': 'Birth chart not found. Please generate your birth chart first.'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        logger.error(f"Error getting dasha overview: {e}")
        return Response(
            {'error': 'Failed to get dasha overview'},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
