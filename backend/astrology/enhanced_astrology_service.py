import requests
import json
from datetime import datetime, timedelta
from django.conf import settings
from django.utils import timezone
from .vimshottari_dasha_calculator import calculate_vimshottari_full, get_current_dasha_periods
from .astrology_service import AstrologyService
import random

class EnhancedAstrologyService(AstrologyService):
    """
    Enhanced astrology service with LLaMA integration and spiritual wellness features
    """
    
    def __init__(self):
        super().__init__()
        self.llama_api_key = settings.LLAMA_API_KEY
        self.llama_api_url = settings.LLAMA_API_URL
    
    def calculate_complete_dasha_system(self, birth_data):
        """
        Calculate complete 5-level Vimshottari Dasha system
        """
        try:
            birth_datetime = datetime.combine(birth_data.birth_date, birth_data.birth_time)
            latitude = float(birth_data.latitude) if birth_data.latitude else 0
            longitude = float(birth_data.longitude) if birth_data.longitude else 0
            
            # Calculate complete dasha system with 5 levels
            dasha_data = calculate_vimshottari_full(
                birth_datetime, 
                latitude, 
                longitude, 
                max_level=5
            )
            
            # Get current active periods
            current_periods = get_current_dasha_periods(dasha_data['dashas'])
            
            return {
                'complete_dasha_system': dasha_data,
                'current_periods': current_periods,
                'moon_nakshatra': dasha_data['moon_nakshatra'],
                'balance_years': dasha_data['balance_years']
            }
        except Exception as e:
            return {
                'error': str(e),
                'complete_dasha_system': None,
                'current_periods': {},
                'moon_nakshatra': None,
                'balance_years': 0
            }
    
    def generate_spiritual_guidance_with_llama(self, user_message, birth_chart_data=None, current_dashas=None):
        """
        Generate spiritual guidance using LLaMA with astrological context
        """
        try:
            # Prepare context for LLaMA
            context = self._build_astrological_context(birth_chart_data, current_dashas)
            
            prompt = f"""You are a wise spiritual guide with deep knowledge of Vedic astrology. 
            
            Astrological Context:
            {context}
            
            User's Message: {user_message}
            
            Provide compassionate, insightful spiritual guidance that:
            1. Acknowledges their current astrological influences
            2. Offers practical wisdom for their spiritual journey
            3. Suggests reflection questions or practices
            4. Maintains a supportive, non-prescriptive tone
            
            Keep the response warm, personal, and under 200 words."""
            
            response = self._call_llama_api(prompt)
            return response
            
        except Exception as e:
            return f"I sense you're seeking guidance during this time. While I'm experiencing some technical challenges, I encourage you to trust your inner wisdom and the cosmic energies surrounding you. Your question shows beautiful self-awareness."
    
    def consolidate_universe_messages(self, messages_data):
        """
        Use LLaMA to consolidate user messages into a unified "Message from the Universe"
        """
        try:
            # Prepare messages for analysis
            message_texts = [msg['message'] for msg in messages_data]
            intentions = [msg.get('intention_category', '') for msg in messages_data]
            
            prompt = f"""You are channeling the collective consciousness of humanity. 
            
            Analyze these {len(message_texts)} heartfelt messages and prayers from souls around the world:
            
            Messages: {json.dumps(message_texts[:50])}  # Limit for API
            Common Intentions: {', '.join(set(intentions))}
            
            Create a unified "Message from the Universe" that:
            1. Identifies 3-5 key themes across all messages
            2. Reflects the collective energy and intention
            3. Offers hope, wisdom, and universal connection
            4. Speaks as if the Universe itself is responding
            5. Is 150-250 words, poetic yet accessible
            
            Begin with "Dear Souls of Earth..." and end with "With infinite love, The Universe"
            """
            
            universe_message = self._call_llama_api(prompt)
            
            # Extract themes (simplified)
            themes = self._extract_themes_from_messages(message_texts, intentions)
            
            return {
                'message': universe_message,
                'themes': themes,
                'source_count': len(message_texts),
                'energy_type': self._determine_energy_type(intentions)
            }
            
        except Exception as e:
            return {
                'message': "Dear Souls of Earth, your collective prayers and intentions create ripples of love across the cosmos. In this moment, know that you are deeply connected to all life, and your hopes and dreams matter. Trust in the unfolding of your journey. With infinite love, The Universe",
                'themes': ['love', 'connection', 'hope'],
                'source_count': len(messages_data),
                'energy_type': 'healing'
            }
    
    def generate_personalized_ritual(self, intention, ritual_type, birth_chart_data, current_transits):
        """
        Generate AI-guided personalized ritual based on astrological context
        """
        try:
            astrological_context = self._build_astrological_context(birth_chart_data, current_transits)
            
            prompt = f"""You are a master of spiritual practices and Vedic wisdom. Create a personalized ritual.
            
            Intention: {intention}
            Ritual Type: {ritual_type}
            
            Astrological Context:
            {astrological_context}
            
            Create a 3-5 step ritual that:
            1. Incorporates the person's astrological influences
            2. Aligns with their stated intention
            3. Includes practical, actionable steps
            4. Takes 15-30 minutes to complete
            5. Uses accessible materials (candles, water, breath, etc.)
            
            Format as JSON with this structure:
            {{
                "title": "Ritual name",
                "duration": "15-20 minutes",
                "materials": ["item1", "item2"],
                "steps": [
                    {{"step": 1, "title": "Step title", "instruction": "Detailed instruction", "duration": "3 minutes"}},
                    ...
                ],
                "closing_reflection": "Brief reflection prompt"
            }}
            """
            
            ritual_response = self._call_llama_api(prompt)
            
            # Parse JSON response or create fallback
            try:
                ritual_data = json.loads(ritual_response)
            except:
                ritual_data = self._create_fallback_ritual(intention, ritual_type)
            
            return ritual_data
            
        except Exception as e:
            return self._create_fallback_ritual(intention, ritual_type)
    
    def generate_wellness_recommendations(self, ascendant_sign, current_dasha, wellness_category):
        """
        Generate personalized wellness recommendations based on astrological factors
        """
        try:
            prompt = f"""You are an expert in Ayurveda and astrological wellness. 
            
            Person's Profile:
            - Ascendant Sign: {ascendant_sign}
            - Current Dasha: {current_dasha}
            - Wellness Focus: {wellness_category}
            
            Provide 3-5 specific, actionable wellness recommendations that:
            1. Align with their ascendant sign's constitution
            2. Support them during their current dasha period
            3. Focus on {wellness_category}
            4. Are practical for daily life
            5. Include brief explanations of astrological reasoning
            
            Format as JSON:
            {{
                "recommendations": [
                    {{"title": "Recommendation title", "description": "What to do", "astrological_reason": "Why this helps", "frequency": "How often"}},
                    ...
                ]
            }}
            """
            
            response = self._call_llama_api(prompt)
            
            try:
                wellness_data = json.loads(response)
            except:
                wellness_data = self._create_fallback_wellness(ascendant_sign, wellness_category)
            
            return wellness_data
            
        except Exception as e:
            return self._create_fallback_wellness(ascendant_sign, wellness_category)
    
    def generate_journal_reflection(self, journal_content, birth_chart_context):
        """
        Generate AI reflection on journal entry using astrological insights
        """
        try:
            prompt = f"""You are a wise spiritual mentor reflecting on someone's journal entry.
            
            Journal Entry: {journal_content[:500]}...
            
            Astrological Context: {self._build_astrological_context(birth_chart_context)}
            
            Provide a thoughtful reflection that:
            1. Identifies patterns or themes in their writing
            2. Asks 1-2 gentle, probing questions
            3. Offers astrological perspective without being prescriptive
            4. Encourages deeper self-inquiry
            5. Is supportive and non-judgmental
            
            Keep it under 150 words and speak as "The Mirror" - a wise, reflective presence.
            """
            
            reflection = self._call_llama_api(prompt)
            return reflection
            
        except Exception as e:
            return "The Mirror reflects: Your words carry deep wisdom. What patterns do you notice in your thoughts and feelings? How might your current cosmic influences be supporting your growth?"
    
    def _call_llama_api(self, prompt):
        """
        Make API call to LLaMA service
        """
        headers = {
            'Authorization': f'Bearer {self.llama_api_key}',
            'Content-Type': 'application/json'
        }
        
        data = {
            'model': settings.LLAMA_MODEL,
            'messages': [
                {'role': 'user', 'content': prompt}
            ],
            'max_tokens': 500,
            'temperature': 0.7
        }
        
        response = requests.post(self.llama_api_url, headers=headers, json=data, timeout=30)
        response.raise_for_status()
        
        result = response.json()
        return result['choices'][0]['message']['content']
    
    def _build_astrological_context(self, birth_chart_data=None, current_dashas=None):
        """
        Build astrological context string for LLaMA prompts
        """
        context_parts = []
        
        if birth_chart_data:
            context_parts.append(f"Birth Chart: {json.dumps(birth_chart_data)}")
        
        if current_dashas:
            context_parts.append(f"Current Dashas: {json.dumps(current_dashas)}")
        
        return "\n".join(context_parts) if context_parts else "No specific astrological context available"
    
    def _extract_themes_from_messages(self, messages, intentions):
        """
        Extract common themes from messages
        """
        # Simplified theme extraction
        all_text = " ".join(messages + intentions).lower()
        
        theme_keywords = {
            'love': ['love', 'relationship', 'heart', 'romance', 'partner'],
            'healing': ['heal', 'health', 'recovery', 'wellness', 'pain'],
            'abundance': ['money', 'wealth', 'abundance', 'prosperity', 'success'],
            'peace': ['peace', 'calm', 'serenity', 'tranquil', 'harmony'],
            'guidance': ['guidance', 'direction', 'path', 'purpose', 'clarity'],
            'gratitude': ['thank', 'grateful', 'blessing', 'appreciate', 'grace']
        }
        
        identified_themes = []
        for theme, keywords in theme_keywords.items():
            if any(keyword in all_text for keyword in keywords):
                identified_themes.append(theme)
        
        return identified_themes[:5]  # Return top 5 themes
    
    def _determine_energy_type(self, intentions):
        """
        Determine overall energy type from intentions
        """
        intention_text = " ".join(intentions).lower()
        
        if any(word in intention_text for word in ['heal', 'health', 'recovery']):
            return 'healing'
        elif any(word in intention_text for word in ['love', 'relationship', 'heart']):
            return 'love'
        elif any(word in intention_text for word in ['abundance', 'money', 'success']):
            return 'manifestation'
        elif any(word in intention_text for word in ['thank', 'grateful', 'blessing']):
            return 'gratitude'
        else:
            return 'general'
    
    def _create_fallback_ritual(self, intention, ritual_type):
        """
        Create fallback ritual when AI generation fails
        """
        return {
            "title": f"{ritual_type.title()} Ritual for {intention}",
            "duration": "15-20 minutes",
            "materials": ["candle", "comfortable seating", "journal"],
            "steps": [
                {"step": 1, "title": "Center Yourself", "instruction": "Light a candle and take 5 deep breaths", "duration": "3 minutes"},
                {"step": 2, "title": "Set Intention", "instruction": f"Clearly state your intention: {intention}", "duration": "2 minutes"},
                {"step": 3, "title": "Meditative Practice", "instruction": "Sit quietly and visualize your intention manifesting", "duration": "10 minutes"},
                {"step": 4, "title": "Gratitude", "instruction": "Express gratitude for the guidance received", "duration": "3 minutes"}
            ],
            "closing_reflection": "How do you feel after this practice? What insights arose?"
        }
    
    def _create_fallback_wellness(self, ascendant_sign, category):
        """
        Create fallback wellness recommendations
        """
        return {
            "recommendations": [
                {
                    "title": f"Daily {category} practice",
                    "description": f"Incorporate gentle {category} into your daily routine",
                    "astrological_reason": f"Supports {ascendant_sign} energy balance",
                    "frequency": "Daily"
                }
            ]
        }
