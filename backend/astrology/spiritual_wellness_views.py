from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from django.contrib.auth import get_user_model

User = get_user_model()
from django.utils import timezone
from django.db.models import Count, Q
from datetime import datetime, timedelta
import json

from .models import (
    MessageToUniverse, UniverseMessage, MoodEntry, 
    SpiritualJournal, AIRitual, WellnessTip, BirthChart, BirthData
)
from .enhanced_astrology_service import EnhancedAstrologyService
from .serializers import UserSerializer


class MessageToUniverseView(APIView):
    """Handle messages to universe - create and bless"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Submit a message to the universe"""
        message_text = request.data.get('message', '')
        intention_category = request.data.get('intention_category', '')
        is_anonymous = request.data.get('is_anonymous', True)
        
        if not message_text:
            return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Create message
        message = MessageToUniverse.objects.create(
            user=request.user,
            message=message_text,
            intention_category=intention_category,
            is_anonymous=is_anonymous
        )
        
        return Response({
            'id': message.id,
            'message': 'Your message has been sent to the universe',
            'created_at': message.created_at
        }, status=status.HTTP_201_CREATED)
    
    def get(self, request):
        """Get recent messages to universe (anonymized)"""
        messages = MessageToUniverse.objects.filter(
            is_active=True
        ).order_by('-created_at')[:50]
        
        message_data = []
        for msg in messages:
            message_data.append({
                'id': msg.id,
                'message': msg.message,
                'intention_category': msg.intention_category,
                'blessing_count': msg.blessing_count,
                'created_at': msg.created_at,
                'can_bless': msg.user != request.user  # Can't bless own messages
            })
        
        return Response({'messages': message_data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def bless_universe_message(request, message_id):
    """Bless/amplify a message to the universe"""
    try:
        message = MessageToUniverse.objects.get(id=message_id, is_active=True)
        
        # Prevent self-blessing
        if message.user == request.user:
            return Response({'error': 'Cannot bless your own message'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Increment blessing count
        message.blessing_count += 1
        message.save()
        
        return Response({
            'message': 'Message blessed successfully',
            'new_blessing_count': message.blessing_count
        })
        
    except MessageToUniverse.DoesNotExist:
        return Response({'error': 'Message not found'}, status=status.HTTP_404_NOT_FOUND)


class UniverseMessageView(APIView):
    """Get current message from the universe"""
    permission_classes = [AllowAny]
    
    def get(self, request):
        """Get the latest universe message"""
        try:
            latest_message = UniverseMessage.objects.filter(is_active=True).first()
            
            if not latest_message:
                # Generate new universe message if none exists
                self._generate_universe_message()
                latest_message = UniverseMessage.objects.filter(is_active=True).first()
            
            return Response({
                'title': latest_message.title,
                'message': latest_message.message,
                'themes': latest_message.themes,
                'energy_type': latest_message.energy_type,
                'generated_at': latest_message.generated_at
            })
            
        except Exception as e:
            return Response({
                'title': 'Message from the Universe',
                'message': 'Dear Souls, in this moment of connection, know that your intentions and prayers create ripples of love across the cosmos. Trust in your journey and the wisdom within you.',
                'themes': ['love', 'connection', 'wisdom'],
                'energy_type': 'healing',
                'generated_at': timezone.now()
            })
    
    def _generate_universe_message(self):
        """Generate new universe message from recent user messages"""
        try:
            # Get recent messages from last 24 hours
            recent_messages = MessageToUniverse.objects.filter(
                created_at__gte=timezone.now() - timedelta(days=1),
                is_active=True
            ).values('message', 'intention_category')
            
            if recent_messages:
                enhanced_service = EnhancedAstrologyService()
                universe_data = enhanced_service.consolidate_universe_messages(list(recent_messages))
                
                # Create new universe message
                UniverseMessage.objects.create(
                    title='Daily Message from the Universe',
                    message=universe_data['message'],
                    themes=universe_data['themes'],
                    energy_type=universe_data['energy_type'],
                    source_message_count=universe_data['source_count']
                )
                
        except Exception as e:
            # Create fallback message
            UniverseMessage.objects.create(
                title='Message from the Universe',
                message='Dear Souls of Earth, your collective energy creates waves of transformation. In this moment, trust in the divine timing of your journey. With infinite love, The Universe',
                themes=['transformation', 'trust', 'divine timing'],
                energy_type='guidance',
                source_message_count=0
            )


class MoodTrackerView(APIView):
    """Handle mood tracking with astrological correlation"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Log daily mood"""
        mood = request.data.get('mood')
        intensity = request.data.get('intensity', 5)
        notes = request.data.get('notes', '')
        
        if not mood:
            return Response({'error': 'Mood is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Get user's current astrological context
            birth_chart = BirthChart.objects.filter(birth_data__user=request.user).first()
            current_context = {}
            
            if birth_chart:
                enhanced_service = EnhancedAstrologyService()
                dasha_data = enhanced_service.calculate_complete_dasha_system(birth_chart.birth_data)
                current_periods = dasha_data.get('current_periods', {})
                
                current_context = {
                    'current_mahadasha': current_periods.get('level_1', {}).get('lord', ''),
                    'current_antardasha': current_periods.get('level_2', {}).get('lord', ''),
                    'planetary_transits': {}  # TODO: Add current transits
                }
            
            # Create mood entry
            mood_entry = MoodEntry.objects.create(
                user=request.user,
                mood=mood,
                intensity=intensity,
                notes=notes,
                **current_context
            )
            
            return Response({
                'id': mood_entry.id,
                'message': 'Mood logged successfully',
                'astrological_context': current_context
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get(self, request):
        """Get mood history and patterns"""
        # Get recent mood entries
        recent_moods = MoodEntry.objects.filter(
            user=request.user
        ).order_by('-created_at')[:30]
        
        mood_data = []
        for mood in recent_moods:
            mood_data.append({
                'date': mood.created_at.date(),
                'mood': mood.mood,
                'intensity': mood.intensity,
                'notes': mood.notes,
                'mahadasha': mood.current_mahadasha,
                'antardasha': mood.current_antardasha
            })
        
        # Analyze patterns (simplified)
        mood_patterns = self._analyze_mood_patterns(recent_moods)
        
        return Response({
            'recent_moods': mood_data,
            'patterns': mood_patterns
        })
    
    def _analyze_mood_patterns(self, mood_entries):
        """Analyze mood patterns with astrological correlation"""
        patterns = {}
        
        # Group by dasha periods
        dasha_moods = {}
        for mood in mood_entries:
            dasha_key = f"{mood.current_mahadasha}-{mood.current_antardasha}"
            if dasha_key not in dasha_moods:
                dasha_moods[dasha_key] = []
            dasha_moods[dasha_key].append(mood.mood)
        
        # Find most common moods per dasha
        for dasha, moods in dasha_moods.items():
            if len(moods) > 2:  # Only analyze if enough data
                most_common = max(set(moods), key=moods.count)
                patterns[dasha] = {
                    'most_common_mood': most_common,
                    'frequency': moods.count(most_common),
                    'total_entries': len(moods)
                }
        
        return patterns


class SpiritualJournalView(APIView):
    """Handle spiritual journaling with AI reflection"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Create journal entry"""
        title = request.data.get('title', '')
        content = request.data.get('content', '')
        intention = request.data.get('intention', '')
        request_reflection = request.data.get('request_reflection', False)
        
        if not content:
            return Response({'error': 'Content is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Get astrological context
            birth_chart = BirthChart.objects.filter(birth_data__user=request.user).first()
            astrological_context = {}
            
            if birth_chart:
                enhanced_service = EnhancedAstrologyService()
                dasha_data = enhanced_service.calculate_complete_dasha_system(birth_chart.birth_data)
                astrological_context = {
                    'current_periods': dasha_data.get('current_periods', {}),
                    'birth_chart_summary': 'Birth chart context'  # Simplified
                }
            
            # Create journal entry
            journal = SpiritualJournal.objects.create(
                user=request.user,
                title=title,
                content=content,
                intention=intention,
                dasha_context=astrological_context
            )
            
            # Generate AI reflection if requested
            ai_reflection = ''
            if request_reflection:
                enhanced_service = EnhancedAstrologyService()
                ai_reflection = enhanced_service.generate_journal_reflection(
                    content, astrological_context
                )
                journal.ai_reflection = ai_reflection
                journal.save()
            
            return Response({
                'id': journal.id,
                'message': 'Journal entry created successfully',
                'ai_reflection': ai_reflection
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get(self, request):
        """Get journal entries"""
        journals = SpiritualJournal.objects.filter(
            user=request.user
        ).order_by('-created_at')[:20]
        
        journal_data = []
        for journal in journals:
            journal_data.append({
                'id': journal.id,
                'title': journal.title,
                'content': journal.content[:200] + '...' if len(journal.content) > 200 else journal.content,
                'intention': journal.intention,
                'ai_reflection': journal.ai_reflection,
                'created_at': journal.created_at,
                'tags': journal.tags
            })
        
        return Response({'journals': journal_data})


class AIRitualView(APIView):
    """Generate and manage AI-guided rituals"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Generate personalized ritual"""
        intention = request.data.get('intention', '')
        ritual_type = request.data.get('ritual_type', 'meditation')
        
        if not intention:
            return Response({'error': 'Intention is required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Get user's birth chart and current transits
            birth_chart = BirthChart.objects.filter(birth_data__user=request.user).first()
            birth_chart_data = {}
            current_transits = {}
            
            if birth_chart:
                enhanced_service = EnhancedAstrologyService()
                dasha_data = enhanced_service.calculate_complete_dasha_system(birth_chart.birth_data)
                birth_chart_data = {
                    'planets': birth_chart.planets,
                    'houses': birth_chart.houses,
                    'current_periods': dasha_data.get('current_periods', {})
                }
                # TODO: Add current transits calculation
            
            # Generate ritual using AI
            enhanced_service = EnhancedAstrologyService()
            ritual_data = enhanced_service.generate_personalized_ritual(
                intention, ritual_type, birth_chart_data, current_transits
            )
            
            # Save ritual
            ai_ritual = AIRitual.objects.create(
                user=request.user,
                ritual_type=ritual_type,
                intention=intention,
                steps=ritual_data.get('steps', []),
                duration_minutes=int(ritual_data.get('duration', '15').split('-')[0]),
                birth_chart_context=birth_chart_data,
                current_transits=current_transits
            )
            
            return Response({
                'id': ai_ritual.id,
                'ritual': ritual_data
            }, status=status.HTTP_201_CREATED)
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get(self, request):
        """Get user's rituals"""
        rituals = AIRitual.objects.filter(
            user=request.user
        ).order_by('-created_at')[:10]
        
        ritual_data = []
        for ritual in rituals:
            ritual_data.append({
                'id': ritual.id,
                'ritual_type': ritual.ritual_type,
                'intention': ritual.intention,
                'steps': ritual.steps,
                'duration_minutes': ritual.duration_minutes,
                'created_at': ritual.created_at,
                'completed_at': ritual.completed_at
            })
        
        return Response({'rituals': ritual_data})


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def complete_ritual(request, ritual_id):
    """Mark ritual as completed"""
    try:
        ritual = AIRitual.objects.get(id=ritual_id, user=request.user)
        ritual.completed_at = timezone.now()
        ritual.save()
        
        return Response({'message': 'Ritual marked as completed'})
        
    except AIRitual.DoesNotExist:
        return Response({'error': 'Ritual not found'}, status=status.HTTP_404_NOT_FOUND)


class WellnessRecommendationView(APIView):
    """Generate personalized wellness recommendations"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        """Generate wellness recommendations"""
        category = request.data.get('category', 'lifestyle')
        
        try:
            # Get user's astrological profile
            birth_chart = BirthChart.objects.filter(birth_data__user=request.user).first()
            
            if not birth_chart:
                return Response({'error': 'Birth chart required for personalized recommendations'}, 
                              status=status.HTTP_400_BAD_REQUEST)
            
            # Extract astrological factors
            ascendant_sign = 'Aries'  # TODO: Extract from birth chart
            enhanced_service = EnhancedAstrologyService()
            dasha_data = enhanced_service.calculate_complete_dasha_system(birth_chart.birth_data)
            current_dasha = dasha_data.get('current_periods', {}).get('level_1', {}).get('lord', 'Sun')
            
            # Generate recommendations
            wellness_data = enhanced_service.generate_wellness_recommendations(
                ascendant_sign, current_dasha, category
            )
            
            # Save recommendations
            for rec in wellness_data.get('recommendations', []):
                WellnessTip.objects.create(
                    user=request.user,
                    category=category,
                    title=rec.get('title', ''),
                    description=rec.get('description', ''),
                    instructions=rec.get('frequency', ''),
                    ascendant_sign=ascendant_sign,
                    current_dasha=current_dasha
                )
            
            return Response(wellness_data)
            
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    def get(self, request):
        """Get user's wellness recommendations"""
        tips = WellnessTip.objects.filter(
            user=request.user
        ).order_by('-created_at')[:20]
        
        tip_data = []
        for tip in tips:
            tip_data.append({
                'id': tip.id,
                'category': tip.category,
                'title': tip.title,
                'description': tip.description,
                'instructions': tip.instructions,
                'is_favorite': tip.is_favorite,
                'created_at': tip.created_at
            })
        
        return Response({'wellness_tips': tip_data})


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_dasha_overview(request):
    """Get comprehensive current dasha overview for dashboard"""
    try:
        birth_chart = BirthChart.objects.filter(birth_data__user=request.user).first()
        
        if not birth_chart:
            return Response({'error': 'Birth chart not found'}, status=status.HTTP_404_NOT_FOUND)
        
        enhanced_service = EnhancedAstrologyService()
        dasha_data = enhanced_service.calculate_complete_dasha_system(birth_chart.birth_data)
        
        # Format current periods for dashboard display
        current_periods = dasha_data.get('current_periods', {})
        dashboard_data = {
            'mahadasha': current_periods.get('level_1', {}),
            'antardasha': current_periods.get('level_2', {}),
            'pratyantardasha': current_periods.get('level_3', {}),
            'sookshma': current_periods.get('level_4', {}),
            'prana': current_periods.get('level_5', {}),
            'moon_nakshatra': dasha_data.get('moon_nakshatra', {}),
            'balance_years': dasha_data.get('balance_years', 0)
        }
        
        return Response(dashboard_data)
        
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
