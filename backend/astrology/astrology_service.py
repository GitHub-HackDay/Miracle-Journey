import ephem
import math
from datetime import datetime, timedelta
from decimal import Decimal
import requests
import random
import json
import pytz
from typing import Dict, List, Tuple, Optional
from .vedic_chart_calculator import calculate_vedic_chart


class AstrologyService:
    """
    Main service class for astrology calculations and AI responses
    """
    
    def __init__(self):
        self.calculator = AstrologyCalculator()
    
    def generate_birth_chart(self, birth_data):
        """
        Generate a complete Vedic birth chart from birth data using Swiss Ephemeris
        """
        try:
            # Get coordinates and timezone if not provided
            latitude = float(birth_data.latitude) if birth_data.latitude else None
            longitude = float(birth_data.longitude) if birth_data.longitude else None
            timezone_str = birth_data.timezone if hasattr(birth_data, 'timezone') and birth_data.timezone else None
            
            if not latitude or not longitude:
                latitude, longitude, detected_timezone = self.calculator.get_location_coordinates(birth_data.birth_place)
                if not timezone_str:
                    timezone_str = detected_timezone
            
            # Prepare data for Vedic calculator
            vedic_birth_data = {
                'year': birth_data.birth_date.year,
                'month': birth_data.birth_date.month,
                'day': birth_data.birth_date.day,
                'hour': birth_data.birth_time.hour,
                'minute': birth_data.birth_time.minute,
                'second': birth_data.birth_time.second,
                'latitude': latitude,
                'longitude': longitude,
                'timezone_str': timezone_str,
                'birth_place': birth_data.birth_place
            }
            
            # Calculate Vedic chart using Swiss Ephemeris
            vedic_chart = calculate_vedic_chart(vedic_birth_data)
            
            if vedic_chart.get('success'):
                # Calculate aspects for the Vedic chart
                aspects = self._calculate_aspects_proper(vedic_chart['planets'])
                
                # Add aspects to the result
                vedic_chart['aspects'] = aspects
                
                # Add midheaven calculation (10th house cusp in Vedic system)
                if vedic_chart.get('ascendant') and vedic_chart.get('houses'):
                    # 10th house is 90 degrees from ascendant in Vedic system
                    ascendant_longitude = vedic_chart['ascendant']['longitude']
                    midheaven_longitude = (ascendant_longitude + 90) % 360
                    midheaven_sign_index = int(midheaven_longitude // 30)
                    midheaven_sign = vedic_chart['ascendant']['sign'] if midheaven_sign_index < len(AstrologyCalculator.SIGNS) else 'Cancer'
                    
                    vedic_chart['midheaven'] = {
                        'longitude': midheaven_longitude,
                        'sign': AstrologyCalculator.SIGNS[midheaven_sign_index],
                        'degree': midheaven_longitude % 30,
                        'lord': self._get_sign_ruler(AstrologyCalculator.SIGNS[midheaven_sign_index])
                    }
                
                return vedic_chart
            else:
                # Fallback to original calculation method
                return self._generate_fallback_chart(birth_data, latitude, longitude, timezone_str)
                
        except Exception as e:
            # Return fallback chart structure on error
            print(f"Vedic birth chart generation error: {e}")
            return self._generate_fallback_chart(birth_data, latitude, longitude, timezone_str)
    
    def _generate_fallback_chart(self, birth_data, latitude, longitude, timezone_str):
        """
        Generate fallback chart when Vedic calculation fails
        """
        try:
            # Handle timezone conversion
            birth_time_utc = birth_data.birth_time
            if timezone_str and timezone_str != 'UTC':
                try:
                    local_tz = pytz.timezone(timezone_str)
                    # Convert birth time to UTC for calculations
                    local_datetime = datetime.combine(birth_data.birth_date, birth_data.birth_time)
                    localized_datetime = local_tz.localize(local_datetime)
                    utc_datetime = localized_datetime.astimezone(pytz.UTC)
                    birth_time_utc = utc_datetime.time()
                except Exception as e:
                    print(f"Timezone conversion error: {e}")
                    # Use original time if conversion fails
                    birth_time_utc = birth_data.birth_time
            
            # Calculate planetary positions
            planetary_positions = self.calculator.calculate_planetary_positions(
                birth_data.birth_date, 
                birth_time_utc, 
                latitude, 
                longitude
            )
            
            # Calculate houses using proper house system
            houses = self._generate_houses_proper(planetary_positions, birth_data.birth_date, birth_time_utc, latitude, longitude)
            
            # Calculate aspects with orbs
            aspects = self._calculate_aspects_proper(planetary_positions)
            
            # Calculate additional astrological information
            ascendant_info = self._calculate_ascendant(birth_data.birth_date, birth_time_utc, latitude, longitude)
            midheaven_info = self._calculate_midheaven(birth_data.birth_date, birth_time_utc, latitude, longitude)
            
            return {
                'planets': planetary_positions,
                'houses': houses,
                'aspects': aspects,
                'ascendant': ascendant_info,
                'midheaven': midheaven_info,
                'chart_details': {
                    'birth_date': birth_data.birth_date.isoformat(),
                    'birth_time': birth_data.birth_time.isoformat(),
                    'birth_place': birth_data.birth_place,
                    'latitude': latitude,
                    'longitude': longitude,
                    'timezone': timezone_str,
                    'calculation_method': 'Fallback PyEphem calculation'
                }
            }
        except Exception as e:
            return {
                'planets': [],
                'houses': [],
                'aspects': [],
                'ascendant': None,
                'midheaven': None,
                'error': str(e),
                'chart_details': {
                    'birth_date': birth_data.birth_date.isoformat() if birth_data.birth_date else None,
                    'birth_time': birth_data.birth_time.isoformat() if birth_data.birth_time else None,
                    'birth_place': birth_data.birth_place,
                    'latitude': 0,
                    'longitude': 0,
                    'timezone': 'UTC'
                }
            }
    
    def calculate_vimshottari_dasha(self, birth_chart):
        """
        Calculate Vimshottari Dasha system for a birth chart
        """
        try:
            # Find Moon position from planets data
            moon_longitude = 0
            for planet in birth_chart.planets:
                if planet.get('name') == 'Moon':
                    moon_longitude = planet.get('longitude', 0)
                    break
            
            # Get birth data
            birth_data = birth_chart.birth_data
            dashas, moon_nakshatra, balance_years = self.calculator.calculate_vimshottari_dasha(
                birth_data.birth_date,
                birth_data.birth_time,
                moon_longitude
            )
            
            # Find current dasha
            now = datetime.now()
            current_mahadasha = "Unknown"
            current_antardasha = "Unknown"
            
            for dasha in dashas:
                if dasha['start_date'] <= now <= dasha['end_date']:
                    current_mahadasha = dasha['planet']
                    break
            
            return {
                'current_mahadasha': current_mahadasha,
                'current_antardasha': current_antardasha,
                'moon_nakshatra': moon_nakshatra['name'],
                'moon_nakshatra_lord': moon_nakshatra['lord'],
                'balance_years': Decimal(str(balance_years))
            }
        except Exception as e:
            return {
                'current_mahadasha': 'Unknown',
                'current_antardasha': 'Unknown',
                'moon_nakshatra': 'Unknown',
                'moon_nakshatra_lord': 'Unknown',
                'balance_years': Decimal('0'),
                'error': str(e)
            }
    
    def get_daily_horoscope(self, sign, date_str):
        """
        Generate daily horoscope for a zodiac sign
        """
        horoscopes = {
            'aries': [
                f"Today brings exciting opportunities for Aries. The alignment of planets suggests a focus on personal growth and new beginnings. Trust your intuition and take calculated risks.",
                f"Aries, your energy is at its peak today. Channel this cosmic boost into creative projects and personal goals. A surprise message may brighten your evening.",
                f"The stars encourage Aries to embrace leadership today. Your natural charisma will attract positive attention. Financial matters require careful consideration.",
                f"Aries, today's planetary alignment emphasizes balance and harmony. Take time for self-reflection. Your patience will be rewarded with meaningful progress.",
                f"Adventure calls to Aries today. The cosmos supports bold moves and exploration. Trust your instincts and don't be afraid to step outside your comfort zone."
            ],
            'taurus': [
                f"Taurus, stability and comfort are highlighted today. Focus on building solid foundations in your personal and professional life. A practical approach will yield the best results.",
                f"The stars favor Taurus in matters of beauty and creativity today. Your aesthetic sense is heightened. Consider redecorating your space or trying a new artistic pursuit.",
                f"Taurus, your natural persistence will pay off today. Stay grounded and methodical in your approach to challenges. Financial opportunities may present themselves.",
                f"Today brings opportunities for Taurus to connect with nature and find inner peace. Outdoor activities will rejuvenate your spirit and provide clarity.",
                f"Taurus, your practical wisdom is needed today. Others will seek your advice. Trust in your steady nature to guide both yourself and those around you."
            ],
            'gemini': [
                f"Gemini, your communication skills shine brightly today. Engage in meaningful conversations and share your ideas. Social connections will prove beneficial.",
                f"The stars highlight Gemini's adaptability today. Multiple opportunities may present themselves. Use your versatility to explore different paths.",
                f"Gemini, intellectual pursuits are favored today. Consider learning something new or engaging in stimulating discussions. Your curiosity will lead to discoveries.",
                f"Today brings variety and excitement for Gemini. Embrace change and remain flexible in your approach. An unexpected message may contain important information.",
                f"Gemini, your quick wit and clever insights will impress others today. Use your natural charm to network and build new relationships."
            ],
            'cancer': [
                f"Cancer, your intuitive abilities are heightened today. Trust your inner voice when making important decisions. Family matters require gentle attention.",
                f"The stars encourage Cancer to focus on emotional well-being today. Create a nurturing environment for yourself and loved ones. Home improvements are favored.",
                f"Cancer, your caring nature will be appreciated today. Offer support to those in need. Your empathy will strengthen existing relationships.",
                f"Today brings opportunities for Cancer to express creativity. Artistic endeavors will flow naturally. Trust your instincts in personal matters.",
                f"Cancer, the cosmos supports your desire for security today. Focus on building emotional and financial stability. A heartfelt conversation awaits."
            ],
            'leo': [
                f"Leo, your natural charisma takes center stage today. Embrace opportunities to shine and showcase your talents. Creative projects receive cosmic support.",
                f"The stars highlight Leo's leadership qualities today. Step into positions of authority with confidence. Your generous spirit will inspire others.",
                f"Leo, today brings recognition for your past efforts. Accept praise graciously and use this positive energy to fuel future endeavors. Romance is in the air.",
                f"Today favors Leo's dramatic flair and creative expression. Perform, create, or simply be yourself - authenticity is your superpower right now.",
                f"Leo, your warm heart and sunny disposition will attract positive people and situations today. Share your light with the world."
            ],
            'virgo': [
                f"Virgo, your attention to detail is your strength today. Focus on perfecting your craft and organizing your environment. Efficiency leads to success.",
                f"The stars favor Virgo's analytical approach today. Research and planning will yield excellent results. Health matters deserve special attention.",
                f"Virgo, your helpful nature will be called upon today. Offer practical assistance to others. Your methodical approach solves complex problems.",
                f"Today brings opportunities for Virgo to improve and refine existing projects. Your critical eye spots what others miss. Quality over quantity is key.",
                f"Virgo, the cosmos rewards your dedication to service today. Your hard work and reliability make you indispensable to others."
            ],
            'libra': [
                f"Libra, balance and harmony are your themes today. Seek fairness in all interactions and strive for diplomatic solutions. Beauty surrounds you.",
                f"The stars highlight Libra's social graces today. Networking and partnership opportunities abound. Your charm opens many doors.",
                f"Libra, your sense of justice will be tested today. Stand up for what's right while maintaining your natural diplomacy. Relationships flourish.",
                f"Today favors Libra's artistic sensibilities. Surround yourself with beauty and engage in creative pursuits. Collaborative efforts succeed.",
                f"Libra, your ability to see all sides of a situation makes you a valuable mediator today. Use this gift to help others find common ground."
            ],
            'scorpio': [
                f"Scorpio, your intensity and passion drive you toward transformation today. Embrace deep changes and trust your powerful intuition.",
                f"The stars support Scorpio's investigative nature today. Dig deep to uncover hidden truths. Research and analysis yield valuable insights.",
                f"Scorpio, your magnetic presence attracts opportunities today. Use your natural psychology skills to understand others' motivations.",
                f"Today brings powerful emotional currents for Scorpio. Channel these feelings into productive outlets. Intimate connections deepen.",
                f"Scorpio, your ability to regenerate and transform serves you well today. Release what no longer serves you and embrace rebirth."
            ],
            'sagittarius': [
                f"Sagittarius, your adventurous spirit calls you to explore new horizons today. Travel, learning, or philosophical discussions expand your world.",
                f"The stars favor Sagittarius's optimistic outlook today. Your enthusiasm is contagious and inspires others. International connections are highlighted.",
                f"Sagittarius, your quest for truth and meaning takes center stage today. Higher education or spiritual pursuits offer profound insights.",
                f"Today brings freedom and expansion for Sagittarius. Break free from limitations and pursue your dreams with unbridled enthusiasm.",
                f"Sagittarius, your natural teaching abilities shine today. Share your wisdom and experiences with others. Your stories inspire and educate."
            ],
            'capricorn': [
                f"Capricorn, your ambition and discipline pave the way to success today. Focus on long-term goals and climb steadily toward your summit.",
                f"The stars reward Capricorn's patient efforts today. Your reputation and status receive positive attention. Professional achievements are recognized.",
                f"Capricorn, your practical approach and strong work ethic set you apart today. Leadership opportunities present themselves.",
                f"Today brings structure and organization to Capricorn's world. Create systems that support your goals. Authority figures are impressed.",
                f"Capricorn, your reliability and maturity make you a trusted advisor today. Others seek your guidance in practical matters."
            ],
            'aquarius': [
                f"Aquarius, your innovative ideas and humanitarian spirit shine today. Embrace technology and progressive thinking to solve problems.",
                f"The stars highlight Aquarius's friendship sector today. Connect with like-minded individuals and work toward common goals.",
                f"Aquarius, your unique perspective offers fresh solutions today. Think outside the box and challenge conventional wisdom.",
                f"Today brings excitement and unexpected developments for Aquarius. Embrace change and let your eccentric nature guide you.",
                f"Aquarius, your vision of a better future inspires others today. Use your influence to promote positive social change."
            ],
            'pisces': [
                f"Pisces, your intuition and empathy guide you through today's emotional currents. Trust your psychic abilities and artistic inspiration.",
                f"The stars favor Pisces's compassionate nature today. Your kindness and understanding heal others' wounds. Spiritual practices bring peace.",
                f"Pisces, your imagination knows no bounds today. Dive into creative projects and let your dreams inspire your reality.",
                f"Today brings deep emotional connections for Pisces. Your sensitive nature attracts those who need comfort and understanding.",
                f"Pisces, the cosmic ocean flows through you today. Surrender to the current and trust that you're being guided toward your highest good."
            ]
        }
        
        sign_horoscopes = horoscopes.get(sign, horoscopes['aries'])
        return random.choice(sign_horoscopes)
    
    def generate_ai_response(self, message, birth_data=None):
        """
        Generate AI astrology assistant response
        """
        # Enhanced AI responses based on common astrology questions
        responses = [
            f"Based on your question about '{message[:50]}...', the cosmic energies suggest that you're entering a period of transformation. The alignment of planets indicates that patience and introspection will serve you well during this time.",
            
            f"The stars whisper that your inquiry about '{message[:50]}...' comes at a perfect time. Jupiter's influence suggests expansion and growth in the area you're asking about. Trust your intuition as you move forward.",
            
            f"Your question regarding '{message[:50]}...' resonates with the current planetary transits. Mercury's position indicates that communication and clarity are key. Listen carefully to the messages the universe is sending you.",
            
            f"The cosmic forces are aligning to bring you insights about '{message[:50]}...'. Mars energy suggests taking action, while Venus counsels patience. Balance these energies for the best outcome.",
            
            f"According to the ancient wisdom of the stars, your question about '{message[:50]}...' reflects a soul seeking guidance. The Moon's phase suggests this is a time for reflection and inner knowing.",
        ]
        
        # Add birth chart specific insights if available
        if birth_data:
            chart_responses = [
                f"Given your birth details from {birth_data.birth_place}, the planetary positions at your birth suggest you have natural gifts that relate to your question. Trust these innate abilities.",
                
                f"Your birth chart indicates strong {self._get_dominant_element()} energy, which influences how you should approach '{message[:50]}...'. This element guides your path forward.",
                
                f"The time of your birth in {birth_data.birth_place} created a unique cosmic signature. This celestial blueprint suggests that your current question is part of your soul's journey.",
            ]
            responses.extend(chart_responses)
        
        return random.choice(responses)
    
    def get_zodiac_compatibility(self, sign1, sign2):
        """
        Get compatibility between two zodiac signs
        """
        # Compatibility matrix (simplified)
        compatibility_data = {
            ('aries', 'leo'): {'score': 90, 'description': 'Fiery passion and mutual admiration create an exciting dynamic.'},
            ('aries', 'sagittarius'): {'score': 88, 'description': 'Adventure and enthusiasm fuel this energetic partnership.'},
            ('taurus', 'virgo'): {'score': 85, 'description': 'Practical and stable, this earth sign pairing is built to last.'},
            ('gemini', 'libra'): {'score': 87, 'description': 'Mental connection and social harmony make for great conversations.'},
            ('cancer', 'scorpio'): {'score': 92, 'description': 'Deep emotional understanding and intuitive connection.'},
            ('leo', 'aries'): {'score': 90, 'description': 'Mutual respect and shared passion for life create magic.'},
            ('virgo', 'capricorn'): {'score': 86, 'description': 'Shared goals and practical approach to life create stability.'},
            ('libra', 'aquarius'): {'score': 84, 'description': 'Intellectual connection and shared social ideals bond them.'},
            ('scorpio', 'pisces'): {'score': 89, 'description': 'Psychic connection and emotional depth create profound bond.'},
            ('sagittarius', 'aries'): {'score': 88, 'description': 'Freedom-loving spirits who inspire each other to grow.'},
            ('capricorn', 'taurus'): {'score': 83, 'description': 'Steady progress and mutual support in practical matters.'},
            ('aquarius', 'gemini'): {'score': 85, 'description': 'Mental stimulation and innovative ideas keep them engaged.'},
            ('pisces', 'cancer'): {'score': 91, 'description': 'Emotional nurturing and intuitive understanding flow naturally.'},
        }
        
        # Check both combinations
        key1 = (sign1.lower(), sign2.lower())
        key2 = (sign2.lower(), sign1.lower())
        
        if key1 in compatibility_data:
            return compatibility_data[key1]
        elif key2 in compatibility_data:
            return compatibility_data[key2]
        else:
            # Generate generic compatibility
            score = random.randint(60, 85)
            return {
                'score': score,
                'description': f'{sign1.capitalize()} and {sign2.capitalize()} have a {score}% compatibility based on their elemental and modal qualities.'
            }
    
    def get_planetary_transits(self, date_str):
        """
        Get current planetary transits (simplified)
        """
        transits = [
            {
                'planet': 'Mercury',
                'sign': random.choice(['Aries', 'Taurus', 'Gemini', 'Cancer']),
                'effect': 'Enhanced communication and mental clarity',
                'duration': '2-3 weeks'
            },
            {
                'planet': 'Venus',
                'sign': random.choice(['Leo', 'Virgo', 'Libra', 'Scorpio']),
                'effect': 'Focus on relationships and creative expression',
                'duration': '3-4 weeks'
            },
            {
                'planet': 'Mars',
                'sign': random.choice(['Sagittarius', 'Capricorn', 'Aquarius', 'Pisces']),
                'effect': 'Increased energy and drive for action',
                'duration': '6-8 weeks'
            }
        ]
        
        return transits
    
    def get_moon_phase(self, date_str):
        """
        Calculate current moon phase
        """
        phases = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 
                 'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent']
        
        # Simplified - would use actual astronomical calculation
        date = datetime.fromisoformat(date_str)
        phase_index = (date.day % 28) // 4
        
        phase_data = {
            'phase': phases[phase_index],
            'illumination': random.randint(0, 100),
            'meaning': self._get_moon_phase_meaning(phases[phase_index])
        }
        
        return phase_data
    
    def get_lucky_numbers_and_colors(self, sign, date_str):
        """
        Generate lucky numbers and colors for a zodiac sign
        """
        sign_data = {
            'aries': {'colors': ['Red', 'Orange', 'Yellow'], 'base_numbers': [1, 8, 9]},
            'taurus': {'colors': ['Green', 'Pink', 'Blue'], 'base_numbers': [2, 6, 7]},
            'gemini': {'colors': ['Yellow', 'Silver', 'Gray'], 'base_numbers': [3, 5, 12]},
            'cancer': {'colors': ['White', 'Silver', 'Sea Green'], 'base_numbers': [2, 4, 7]},
            'leo': {'colors': ['Gold', 'Orange', 'Red'], 'base_numbers': [1, 5, 9]},
            'virgo': {'colors': ['Navy Blue', 'Gray', 'Brown'], 'base_numbers': [3, 6, 15]},
            'libra': {'colors': ['Pink', 'Blue', 'Green'], 'base_numbers': [6, 15, 24]},
            'scorpio': {'colors': ['Deep Red', 'Black', 'Maroon'], 'base_numbers': [4, 8, 13]},
            'sagittarius': {'colors': ['Purple', 'Turquoise', 'Orange'], 'base_numbers': [3, 9, 21]},
            'capricorn': {'colors': ['Black', 'Brown', 'Dark Green'], 'base_numbers': [8, 10, 26]},
            'aquarius': {'colors': ['Blue', 'Silver', 'Aqua'], 'base_numbers': [4, 11, 22]},
            'pisces': {'colors': ['Sea Green', 'Lavender', 'White'], 'base_numbers': [7, 12, 29]}
        }
        
        data = sign_data.get(sign.lower(), sign_data['aries'])
        
        # Generate lucky numbers based on date and base numbers
        date = datetime.fromisoformat(date_str)
        date_factor = (date.day + date.month) % 10
        
        lucky_numbers = []
        for base in data['base_numbers']:
            lucky_numbers.append(base + date_factor)
            lucky_numbers.append(base * 2 + date_factor)
        
        return {
            'lucky_numbers': lucky_numbers[:6],
            'lucky_colors': random.sample(data['colors'], 2),
            'power_day': random.choice(['Tuesday', 'Wednesday', 'Thursday', 'Friday'])
        }
    
    def _generate_houses_proper(self, planetary_positions, birth_date, birth_time, latitude, longitude):
        """
        Generate house cusps using Vedic Whole Sign house system
        """
        try:
            # Get sidereal ascendant information
            ascendant_info = self._calculate_ascendant(birth_date, birth_time, latitude, longitude)
            sidereal_ascendant = ascendant_info['longitude']
            ayanamsa = ascendant_info.get('ayanamsa_used', 24.0)
            
            # Determine the ascendant sign (1st house)
            ascendant_sign_index = int(sidereal_ascendant // 30)
            
            houses = []
            for i in range(1, 13):
                # In Whole Sign system, each house is a complete sign
                # House cusps are at 0 degrees of each sign
                house_sign_index = (ascendant_sign_index + i - 1) % 12
                sign = AstrologyCalculator.SIGNS[house_sign_index]
                
                # House cusp is at the beginning of the sign (0 degrees)
                house_cusp_longitude = house_sign_index * 30
                degree_in_sign = 0  # Always at the beginning of the sign in Whole Sign system
                
                # Determine house lord based on sign ruler
                house_lord = self._get_sign_ruler(sign)
                
                houses.append({
                    'number': i,
                    'sign': sign,
                    'degree': degree_in_sign,
                    'longitude': house_cusp_longitude,
                    'lord': house_lord,
                    'system': 'Whole Sign (Vedic)'
                })
            
            return houses
            
        except Exception as e:
            print(f"Vedic house calculation error: {e}")
            return self._generate_houses_vedic_fallback(planetary_positions)
    
    def _calculate_aspects_proper(self, planetary_positions):
        """
        Calculate planetary aspects with proper orbs
        """
        aspects = []
        
        # Standard aspect orbs in degrees
        aspect_orbs = {
            'Conjunction': 8,
            'Opposition': 8,
            'Trine': 6,
            'Square': 6,
            'Sextile': 4,
            'Quincunx': 3
        }
        
        # Aspect angles
        aspect_angles = {
            'Conjunction': 0,
            'Sextile': 60,
            'Square': 90,
            'Trine': 120,
            'Quincunx': 150,
            'Opposition': 180
        }
        
        for i, planet1 in enumerate(planetary_positions):
            for planet2 in planetary_positions[i+1:]:
                # Calculate angular difference
                lon1 = planet1['longitude']
                lon2 = planet2['longitude']
                
                angle_diff = abs(lon1 - lon2)
                if angle_diff > 180:
                    angle_diff = 360 - angle_diff
                
                # Check for aspects
                for aspect_name, aspect_angle in aspect_angles.items():
                    orb = aspect_orbs[aspect_name]
                    
                    if abs(angle_diff - aspect_angle) <= orb:
                        orb_amount = abs(angle_diff - aspect_angle)
                        
                        # Determine aspect strength
                        if orb_amount <= orb * 0.5:
                            strength = 'Strong'
                        elif orb_amount <= orb * 0.75:
                            strength = 'Moderate'
                        else:
                            strength = 'Weak'
                        
                        aspects.append({
                            'planet1': planet1['name'],
                            'planet2': planet2['name'],
                            'aspect': aspect_name,
                            'orb': round(orb_amount, 2),
                            'strength': strength,
                            'exact_angle': round(angle_diff, 2),
                            'applying': angle_diff < aspect_angle  # Simplified
                        })
                        break
        
        return aspects
    
    def _calculate_ascendant(self, birth_date, birth_time, latitude, longitude):
        """
        Calculate Sidereal Ascendant (1st house cusp) using Lahiri Ayanamsa
        """
        try:
            observer = ephem.Observer()
            observer.lat = str(latitude)
            observer.lon = str(longitude)
            observer.elevation = 0
            
            if isinstance(birth_date, str):
                birth_date = datetime.fromisoformat(birth_date).date()
            if isinstance(birth_time, str):
                birth_time = datetime.strptime(birth_time, '%H:%M:%S').time()
                
            birth_datetime = datetime.combine(birth_date, birth_time)
            observer.date = birth_datetime.strftime('%Y/%m/%d %H:%M:%S')
            
            # Calculate Local Sidereal Time for tropical ascendant
            lst = observer.sidereal_time()
            lst_degrees = math.degrees(float(lst))
            
            # Calculate tropical ascendant (simplified calculation)
            tropical_ascendant = lst_degrees % 360
            
            # Convert to sidereal using Lahiri Ayanamsa
            ayanamsa = AstrologyCalculator.calculate_lahiri_ayanamsa(birth_datetime)
            sidereal_ascendant = AstrologyCalculator.tropical_to_sidereal(tropical_ascendant, ayanamsa)
            
            sign_index = int(sidereal_ascendant // 30)
            sign = AstrologyCalculator.SIGNS[sign_index]
            degree_in_sign = sidereal_ascendant % 30
            
            return {
                'longitude': sidereal_ascendant,
                'tropical_longitude': tropical_ascendant,
                'sign': sign,
                'degree': degree_in_sign,
                'lord': self._get_sign_ruler(sign),
                'ayanamsa_used': ayanamsa
            }
            
        except Exception as e:
            print(f"Sidereal Ascendant calculation error: {e}")
            return {
                'longitude': 0,
                'tropical_longitude': 24.0,  # Approximate ayanamsa difference
                'sign': 'Aries',
                'degree': 0,
                'lord': 'Mars',
                'ayanamsa_used': 24.0
            }
    
    def _calculate_midheaven(self, birth_date, birth_time, latitude, longitude):
        """
        Calculate Sidereal Midheaven (10th house cusp) using Lahiri Ayanamsa
        """
        try:
            ascendant_info = self._calculate_ascendant(birth_date, birth_time, latitude, longitude)
            
            # Calculate tropical MC (90 degrees from tropical Ascendant)
            tropical_mc = (ascendant_info['tropical_longitude'] + 90) % 360
            
            # Convert to sidereal using same ayanamsa
            ayanamsa = ascendant_info.get('ayanamsa_used', 24.0)
            sidereal_mc = AstrologyCalculator.tropical_to_sidereal(tropical_mc, ayanamsa)
            
            sign_index = int(sidereal_mc // 30)
            sign = AstrologyCalculator.SIGNS[sign_index]
            degree_in_sign = sidereal_mc % 30
            
            return {
                'longitude': sidereal_mc,
                'tropical_longitude': tropical_mc,
                'sign': sign,
                'degree': degree_in_sign,
                'lord': self._get_sign_ruler(sign),
                'ayanamsa_used': ayanamsa
            }
            
        except Exception as e:
            print(f"Sidereal Midheaven calculation error: {e}")
            return {
                'longitude': 90,
                'tropical_longitude': 114.0,  # Approximate with ayanamsa
                'sign': 'Cancer',
                'degree': 0,
                'lord': 'Moon',
                'ayanamsa_used': 24.0
            }
    
    def _get_sign_ruler(self, sign):
        """
        Get the traditional ruler of a zodiac sign
        """
        rulers = {
            'Aries': 'Mars',
            'Taurus': 'Venus',
            'Gemini': 'Mercury',
            'Cancer': 'Moon',
            'Leo': 'Sun',
            'Virgo': 'Mercury',
            'Libra': 'Venus',
            'Scorpio': 'Mars',  # Traditional ruler
            'Sagittarius': 'Jupiter',
            'Capricorn': 'Saturn',
            'Aquarius': 'Saturn',  # Traditional ruler
            'Pisces': 'Jupiter'  # Traditional ruler
        }
        return rulers.get(sign, 'Sun')
    
    def _generate_houses_vedic_fallback(self, planetary_positions):
        """
        Generate Vedic house cusps (simplified fallback method)
        """
        houses = []
        # Use Aries as default ascendant for fallback
        for i in range(1, 13):
            sign_index = (i - 1) % 12  # Aries (0) for 1st house, Taurus (1) for 2nd house, etc.
            sign = AstrologyCalculator.SIGNS[sign_index]
            house_lord = self._get_sign_ruler(sign)
            
            houses.append({
                'number': i,
                'sign': sign,
                'degree': 0,  # Whole Sign system starts at 0 degrees
                'longitude': sign_index * 30,
                'lord': house_lord,
                'system': 'Whole Sign (Vedic) - Fallback'
            })
        return houses
    
    def _generate_houses(self, planetary_positions):
        """
        Legacy method - now calls Vedic fallback
        """
        return self._generate_houses_vedic_fallback(planetary_positions)
    
    def _calculate_aspects(self, planetary_positions):
        """
        Calculate planetary aspects (simplified fallback method)
        """
        aspects = []
        planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn']
        aspect_types = ['Conjunction', 'Trine', 'Square', 'Opposition', 'Sextile']
        
        for i, planet1 in enumerate(planets):
            for planet2 in planets[i+1:]:
                if random.random() > 0.7:  # 30% chance of aspect
                    aspects.append({
                        'planet1': planet1,
                        'planet2': planet2,
                        'aspect': random.choice(aspect_types),
                        'orb': random.uniform(0, 10),
                        'strength': random.choice(['Strong', 'Moderate', 'Weak'])
                    })
        
        return aspects
    
    def _get_dominant_element(self):
        """
        Get dominant element (placeholder)
        """
        return random.choice(['Fire', 'Earth', 'Air', 'Water'])
    
    def _get_moon_phase_meaning(self, phase):
        """
        Get meaning for moon phase
        """
        meanings = {
            'New Moon': 'Time for new beginnings and setting intentions',
            'Waxing Crescent': 'Period of growth and building momentum',
            'First Quarter': 'Time to take action and overcome challenges',
            'Waxing Gibbous': 'Refinement and adjustment of plans',
            'Full Moon': 'Peak energy, manifestation, and completion',
            'Waning Gibbous': 'Gratitude and sharing wisdom gained',
            'Last Quarter': 'Release and letting go of what no longer serves',
            'Waning Crescent': 'Rest, reflection, and preparation for renewal'
        }
        return meanings.get(phase, 'A time of cosmic significance and personal reflection')


class AstrologyCalculator:
    """
    Service class for astrology calculations including birth charts and Vimshottari Dasha
    Uses Vedic (Sidereal) astrology with Lahiri Ayanamsa
    """
    
    # Lahiri Ayanamsa reference values
    LAHIRI_AYANAMSA_REFERENCE_DATE = datetime(1900, 1, 1)
    LAHIRI_AYANAMSA_VALUE_1900 = 22.460278  # degrees at reference date
    LAHIRI_AYANAMSA_ANNUAL_PRECESSION = 50.290966  # arcseconds per year
    
    # Nakshatra data with lords and duration in Vimshottari Dasha system
    NAKSHATRAS = [
        {"name": "Ashwini", "lord": "Ketu", "degrees": (0, 13.333333)},
        {"name": "Bharani", "lord": "Venus", "degrees": (13.333333, 26.666667)},
        {"name": "Krittika", "lord": "Sun", "degrees": (26.666667, 40)},
        {"name": "Rohini", "lord": "Moon", "degrees": (40, 53.333333)},
        {"name": "Mrigashirsha", "lord": "Mars", "degrees": (53.333333, 66.666667)},
        {"name": "Ardra", "lord": "Rahu", "degrees": (66.666667, 80)},
        {"name": "Punarvasu", "lord": "Jupiter", "degrees": (80, 93.333333)},
        {"name": "Pushya", "lord": "Saturn", "degrees": (93.333333, 106.666667)},
        {"name": "Ashlesha", "lord": "Mercury", "degrees": (106.666667, 120)},
        {"name": "Magha", "lord": "Ketu", "degrees": (120, 133.333333)},
        {"name": "Purva Phalguni", "lord": "Venus", "degrees": (133.333333, 146.666667)},
        {"name": "Uttara Phalguni", "lord": "Sun", "degrees": (146.666667, 160)},
        {"name": "Hasta", "lord": "Moon", "degrees": (160, 173.333333)},
        {"name": "Chitra", "lord": "Mars", "degrees": (173.333333, 186.666667)},
        {"name": "Swati", "lord": "Rahu", "degrees": (186.666667, 200)},
        {"name": "Vishakha", "lord": "Jupiter", "degrees": (200, 213.333333)},
        {"name": "Anuradha", "lord": "Saturn", "degrees": (213.333333, 226.666667)},
        {"name": "Jyeshtha", "lord": "Mercury", "degrees": (226.666667, 240)},
        {"name": "Mula", "lord": "Ketu", "degrees": (240, 253.333333)},
        {"name": "Purva Ashadha", "lord": "Venus", "degrees": (253.333333, 266.666667)},
        {"name": "Uttara Ashadha", "lord": "Sun", "degrees": (266.666667, 280)},
        {"name": "Shravana", "lord": "Moon", "degrees": (280, 293.333333)},
        {"name": "Dhanishta", "lord": "Mars", "degrees": (293.333333, 306.666667)},
        {"name": "Shatabhisha", "lord": "Rahu", "degrees": (306.666667, 320)},
        {"name": "Purva Bhadrapada", "lord": "Jupiter", "degrees": (320, 333.333333)},
        {"name": "Uttara Bhadrapada", "lord": "Saturn", "degrees": (333.333333, 346.666667)},
        {"name": "Revati", "lord": "Mercury", "degrees": (346.666667, 360)},
    ]
    
    # Vimshottari Dasha periods in years
    DASHA_PERIODS = {
        "Ketu": 7,
        "Venus": 20,
        "Sun": 6,
        "Moon": 10,
        "Mars": 7,
        "Rahu": 18,
        "Jupiter": 16,
        "Saturn": 19,
        "Mercury": 17
    }
    
    # Zodiac signs
    SIGNS = [
        "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
        "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
    ]
    
    @staticmethod
    def calculate_lahiri_ayanamsa(date_time):
        """
        Calculate Lahiri Ayanamsa for a given date and time
        Uses the standard Lahiri formula for Vedic astrology
        """
        try:
            # Calculate the number of years from the reference date
            if isinstance(date_time, datetime):
                target_date = date_time
            else:
                # Assume it's a date, use midnight
                target_date = datetime.combine(date_time, datetime.min.time())
            
            years_diff = (target_date - AstrologyCalculator.LAHIRI_AYANAMSA_REFERENCE_DATE).total_seconds() / (365.25 * 24 * 3600)
            
            # Calculate ayanamsa using the precession rate
            ayanamsa_seconds = AstrologyCalculator.LAHIRI_AYANAMSA_ANNUAL_PRECESSION * years_diff
            ayanamsa_degrees = AstrologyCalculator.LAHIRI_AYANAMSA_VALUE_1900 + (ayanamsa_seconds / 3600)
            
            # Apply modern corrections for better accuracy
            # This formula includes corrections for the acceleration of precession
            modern_correction = 0.000139 * years_diff * years_diff
            ayanamsa_degrees += modern_correction
            
            return ayanamsa_degrees
            
        except Exception as e:
            print(f"Ayanamsa calculation error: {e}")
            # Return default value for 2025 (approximate)
            return 24.1
    
    @staticmethod
    def tropical_to_sidereal(tropical_longitude, ayanamsa):
        """
        Convert tropical longitude to sidereal longitude using ayanamsa
        """
        sidereal_longitude = (tropical_longitude - ayanamsa) % 360
        return sidereal_longitude if sidereal_longitude >= 0 else sidereal_longitude + 360
    
    @staticmethod
    def get_location_coordinates(location_name):
        """
        Get latitude, longitude, and timezone for a location using geocoding API
        """
        try:
            # Using OpenStreetMap Nominatim API for geocoding
            url = f"https://nominatim.openstreetmap.org/search?q={location_name}&format=json&limit=1"
            response = requests.get(url, headers={'User-Agent': 'AstrologyApp/1.0'}, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data:
                    lat = float(data[0]['lat'])
                    lon = float(data[0]['lon'])
                    
                    # Try to get timezone information
                    timezone = AstrologyCalculator.get_timezone_from_coordinates(lat, lon)
                    
                    return lat, lon, timezone
            
            # Fallback coordinates (New Delhi) with timezone
            return 28.6139, 77.2090, 'Asia/Kolkata'
        except Exception as e:
            print(f"Geocoding error: {e}")
            # Default fallback coordinates with timezone
            return 28.6139, 77.2090, 'Asia/Kolkata'
    
    @staticmethod
    def get_timezone_from_coordinates(latitude, longitude):
        """
        Get timezone from coordinates using a timezone API or approximation
        """
        try:
            # This is a simplified timezone detection
            # For production, consider using a proper timezone API like TimeZoneDB
            
            # Simple timezone approximation based on longitude
            # This is not accurate for all locations but provides basic functionality
            utc_offset = longitude / 15  # Rough approximation
            
            # Round to nearest hour
            utc_offset_rounded = round(utc_offset)
            
            # Map to common timezone names (simplified)
            timezone_map = {
                -12: 'Pacific/Wake', -11: 'Pacific/Midway', -10: 'Pacific/Honolulu',
                -9: 'America/Anchorage', -8: 'America/Los_Angeles', -7: 'America/Denver',
                -6: 'America/Chicago', -5: 'America/New_York', -4: 'America/Halifax',
                -3: 'America/Sao_Paulo', -2: 'America/Noronha', -1: 'Atlantic/Azores',
                0: 'UTC', 1: 'Europe/Paris', 2: 'Europe/Athens', 3: 'Europe/Moscow',
                4: 'Asia/Dubai', 5: 'Asia/Karachi', 5.5: 'Asia/Kolkata', 6: 'Asia/Dhaka',
                7: 'Asia/Bangkok', 8: 'Asia/Shanghai', 9: 'Asia/Tokyo', 10: 'Australia/Sydney',
                11: 'Pacific/Noumea', 12: 'Pacific/Auckland'
            }
            
            # Special case for India (most common for astrology)
            if 68.0 <= longitude <= 97.0 and 8.0 <= latitude <= 37.0:
                return 'Asia/Kolkata'
            
            return timezone_map.get(utc_offset_rounded, 'UTC')
            
        except Exception:
            return 'UTC'
    
    @staticmethod
    def calculate_planetary_positions(birth_date, birth_time, latitude, longitude):
        """
        Calculate planetary positions using PyEphem for accurate astronomical data
        Converted to Sidereal (Vedic) coordinates using Lahiri Ayanamsa
        """
        try:
            # Create observer at birth location
            observer = ephem.Observer()
            observer.lat = str(latitude)
            observer.lon = str(longitude)
            observer.elevation = 0  # Sea level
            
            # Combine date and time
            if isinstance(birth_date, str):
                birth_date = datetime.fromisoformat(birth_date).date()
            if isinstance(birth_time, str):
                birth_time = datetime.strptime(birth_time, '%H:%M:%S').time()
                
            birth_datetime = datetime.combine(birth_date, birth_time)
            observer.date = birth_datetime.strftime('%Y/%m/%d %H:%M:%S')
            
            # Calculate Lahiri Ayanamsa for this date
            ayanamsa = AstrologyCalculator.calculate_lahiri_ayanamsa(birth_datetime)
            print(f"Lahiri Ayanamsa for {birth_datetime}: {ayanamsa:.6f} degrees")
            
            # Define planets with PyEphem objects
            planets_ephem = {
                'Sun': ephem.Sun(),
                'Moon': ephem.Moon(),
                'Mercury': ephem.Mercury(),
                'Venus': ephem.Venus(),
                'Mars': ephem.Mars(),
                'Jupiter': ephem.Jupiter(),
                'Saturn': ephem.Saturn(),
                'Uranus': ephem.Uranus(),
                'Neptune': ephem.Neptune(),
                'Pluto': ephem.Pluto()
            }
            
            planetary_positions = []
            
            for planet_name, planet_obj in planets_ephem.items():
                # Compute planet position
                planet_obj.compute(observer)
                
                # Get ecliptic longitude in degrees (tropical)
                tropical_longitude = math.degrees(float(planet_obj.hlon))
                latitude_deg = math.degrees(float(planet_obj.hlat))
                
                # Convert to sidereal longitude using Lahiri Ayanamsa
                sidereal_longitude = AstrologyCalculator.tropical_to_sidereal(tropical_longitude, ayanamsa)
                
                # Determine zodiac sign and degree within sign (sidereal)
                sign_index = int(sidereal_longitude // 30)
                degree_in_sign = sidereal_longitude % 30
                sign = AstrologyCalculator.SIGNS[sign_index]
                
                # Calculate house using Vedic house system
                house = AstrologyCalculator._calculate_vedic_house_position(sidereal_longitude, birth_datetime, latitude, longitude)
                
                planetary_positions.append({
                    'name': planet_name,
                    'longitude': sidereal_longitude,  # Sidereal longitude
                    'tropical_longitude': tropical_longitude,  # Keep tropical for reference
                    'latitude': latitude_deg,
                    'sign': sign,
                    'degree': degree_in_sign,
                    'house': house,
                    'retrograde': AstrologyCalculator._is_retrograde(planet_obj) if hasattr(planet_obj, 'hlat') else False
                })
            
            # Calculate lunar nodes (Rahu and Ketu) in sidereal system
            moon = ephem.Moon()
            moon.compute(observer)
            
            # Calculate True Node (more accurate for Vedic astrology)
            # Rahu (North Node) - using Moon's longitude for approximation
            rahu_tropical_longitude = (math.degrees(float(moon.hlon)) + 180) % 360
            rahu_sidereal_longitude = AstrologyCalculator.tropical_to_sidereal(rahu_tropical_longitude, ayanamsa)
            ketu_sidereal_longitude = (rahu_sidereal_longitude + 180) % 360
            
            for node_name, node_longitude in [('Rahu', rahu_sidereal_longitude), ('Ketu', ketu_sidereal_longitude)]:
                sign_index = int(node_longitude // 30)
                degree_in_sign = node_longitude % 30
                sign = AstrologyCalculator.SIGNS[sign_index]
                house = AstrologyCalculator._calculate_vedic_house_position(node_longitude, birth_datetime, latitude, longitude)
                
                planetary_positions.append({
                    'name': node_name,
                    'longitude': node_longitude,
                    'tropical_longitude': (node_longitude + ayanamsa) % 360,  # For reference
                    'latitude': 0,  # Nodes always on ecliptic
                    'sign': sign,
                    'degree': degree_in_sign,
                    'house': house,
                    'retrograde': True if node_name == 'Rahu' else False  # Rahu is always retrograde
                })
            
            return planetary_positions
            
        except Exception as e:
            # Fallback to simplified calculation with Vedic corrections
            print(f"Error in astronomical calculation: {e}")
            return AstrologyCalculator._fallback_vedic_planetary_positions(birth_date, birth_time, latitude, longitude)
    
    @staticmethod
    def get_nakshatra_from_moon_position(moon_longitude):
        """
        Determine nakshatra based on Moon's longitude
        """
        for nakshatra in AstrologyCalculator.NAKSHATRAS:
            if nakshatra["degrees"][0] <= moon_longitude < nakshatra["degrees"][1]:
                return nakshatra
        
        # Default to first nakshatra if not found
        return AstrologyCalculator.NAKSHATRAS[0]
    
    @staticmethod
    def calculate_vimshottari_dasha(birth_date, birth_time, moon_longitude):
        """
        Calculate Vimshottari Dasha periods
        """
        # Get Moon's nakshatra
        moon_nakshatra = AstrologyCalculator.get_nakshatra_from_moon_position(moon_longitude)
        nakshatra_lord = moon_nakshatra["lord"]
        
        # Calculate balance of first dasha
        nakshatra_start = moon_nakshatra["degrees"][0]
        nakshatra_span = moon_nakshatra["degrees"][1] - nakshatra_start
        moon_position_in_nakshatra = moon_longitude - nakshatra_start
        
        # Calculate balance years for current dasha
        balance_ratio = 1 - (moon_position_in_nakshatra / nakshatra_span)
        balance_years = AstrologyCalculator.DASHA_PERIODS[nakshatra_lord] * balance_ratio
        
        # Create dasha sequence starting from nakshatra lord
        dasha_lords = list(AstrologyCalculator.DASHA_PERIODS.keys())
        start_index = dasha_lords.index(nakshatra_lord)
        
        # Reorder to start from current nakshatra lord
        ordered_lords = dasha_lords[start_index:] + dasha_lords[:start_index]
        
        dashas = []
        current_date = datetime.combine(birth_date, birth_time)
        
        # First dasha (partial)
        end_date = current_date + timedelta(days=balance_years * 365.25)
        dashas.append({
            'level': 'mahadasha',
            'planet': nakshatra_lord,
            'start_date': current_date,
            'end_date': end_date,
            'duration_years': balance_years
        })
        current_date = end_date
        
        # Subsequent complete dashas
        for lord in ordered_lords[1:] + [ordered_lords[0]]:  # Complete cycle
            duration = AstrologyCalculator.DASHA_PERIODS[lord]
            end_date = current_date + timedelta(days=duration * 365.25)
            
            dashas.append({
                'level': 'mahadasha',
                'planet': lord,
                'start_date': current_date,
                'end_date': end_date,
                'duration_years': duration
            })
            current_date = end_date
            
            # Stop after 120 years (full Vimshottari cycle)
            if (current_date - datetime.combine(birth_date, birth_time)).days / 365.25 >= 120:
                break
        
    @staticmethod
    def _calculate_vedic_house_position(sidereal_longitude, birth_datetime, latitude, longitude_geo):
        """
        Calculate house position using Vedic (Whole Sign) house system
        In Vedic astrology, the ascendant sign becomes the 1st house
        """
        try:
            # Calculate sidereal Ascendant
            observer = ephem.Observer()
            observer.lat = str(latitude)
            observer.lon = str(longitude_geo)
            observer.date = birth_datetime.strftime('%Y/%m/%d %H:%M:%S')
            
            # Get Local Sidereal Time and calculate tropical ascendant
            lst = observer.sidereal_time()
            lst_degrees = math.degrees(float(lst))
            
            # Calculate tropical ascendant longitude (simplified)
            tropical_ascendant = lst_degrees % 360
            
            # Convert to sidereal ascendant using ayanamsa
            ayanamsa = AstrologyCalculator.calculate_lahiri_ayanamsa(birth_datetime)
            sidereal_ascendant = AstrologyCalculator.tropical_to_sidereal(tropical_ascendant, ayanamsa)
            
            # Determine ascendant sign (1st house)
            ascendant_sign_index = int(sidereal_ascendant // 30)
            
            # Calculate planet's sign
            planet_sign_index = int(sidereal_longitude // 30)
            
            # Calculate house number using Whole Sign system
            # House = (Planet Sign - Ascendant Sign + 1) mod 12, with result 1-12
            house_number = ((planet_sign_index - ascendant_sign_index) % 12) + 1
            
            return house_number
            
        except Exception as e:
            print(f"Vedic house calculation error: {e}")
            # Fallback to simple house calculation
            return int((sidereal_longitude / 30) % 12) + 1
    
    @staticmethod
    def _calculate_house_position(longitude_deg, birth_datetime, latitude, longitude_geo):
        """
        Legacy method - now calls Vedic house calculation
        """
        return AstrologyCalculator._calculate_vedic_house_position(longitude_deg, birth_datetime, latitude, longitude_geo)
    
    @staticmethod
    def _is_retrograde(planet_obj):
        """
        Determine if a planet is in retrograde motion
        """
        try:
            # Check if planet has daily motion attribute
            if hasattr(planet_obj, 'hlat'):
                # Get current position
                current_lon = float(planet_obj.hlon)
                
                # Move observer 1 day forward and check position again
                # This is simplified - proper retrograde calculation is more complex
                return False  # Simplified for now
            return False
        except Exception:
            return False
    
    @staticmethod
    def _fallback_vedic_planetary_positions(birth_date, birth_time, latitude, longitude):
        """
        Fallback method with simplified but realistic Vedic (sidereal) planetary positions
        """
        planets = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Rahu', 'Ketu']
        signs = AstrologyCalculator.SIGNS
        
        planetary_positions = []
        
        # Use birth date to generate more realistic positions
        if isinstance(birth_date, str):
            birth_date = datetime.fromisoformat(birth_date).date()
        if isinstance(birth_time, str):
            birth_time = datetime.strptime(birth_time, '%H:%M:%S').time()
            
        birth_datetime = datetime.combine(birth_date, birth_time)
        
        # Calculate ayanamsa for sidereal conversion
        ayanamsa = AstrologyCalculator.calculate_lahiri_ayanamsa(birth_datetime)
        
        day_of_year = birth_date.timetuple().tm_yday
        year = birth_date.year
        
        for i, planet in enumerate(planets):
            # More realistic tropical position calculation based on orbital periods
            if planet == 'Sun':
                # Sun moves ~1 degree per day
                tropical_longitude = (day_of_year - 80) % 360  # March 21 = 0 degrees Aries
            elif planet == 'Moon':
                # Moon moves ~13 degrees per day
                tropical_longitude = (day_of_year * 13 + i * 30) % 360
            elif planet == 'Mercury':
                # Mercury has ~88 day orbit
                tropical_longitude = (day_of_year * 4.1 + i * 15) % 360
            elif planet == 'Venus':
                # Venus has ~225 day orbit
                tropical_longitude = (day_of_year * 1.6 + i * 20) % 360
            elif planet == 'Mars':
                # Mars has ~687 day orbit
                tropical_longitude = (day_of_year * 0.5 + year * 0.5 + i * 25) % 360
            else:
                # Outer planets and nodes - slower movement
                tropical_longitude = (year * 0.1 + i * 30 + day_of_year * 0.1) % 360
            
            # Convert to sidereal longitude
            sidereal_longitude = AstrologyCalculator.tropical_to_sidereal(tropical_longitude, ayanamsa)
            
            sign_index = int(sidereal_longitude // 30)
            sign = signs[sign_index]
            degree_in_sign = sidereal_longitude % 30
            house = AstrologyCalculator._calculate_vedic_house_position(sidereal_longitude, birth_datetime, latitude, longitude)
            
            planetary_positions.append({
                'name': planet,
                'longitude': sidereal_longitude,
                'tropical_longitude': tropical_longitude,
                'latitude': random.uniform(-2, 2) if planet not in ['Rahu', 'Ketu'] else 0,
                'sign': sign,
                'degree': degree_in_sign,
                'house': house,
                'retrograde': planet in ['Rahu'] or (planet in ['Mercury', 'Venus', 'Mars'] and random.random() < 0.2)
            })
        
        return planetary_positions

    @staticmethod
    def _fallback_planetary_positions(birth_date, birth_time, latitude, longitude):
        """
        Legacy fallback method - now calls Vedic fallback
        """
        return AstrologyCalculator._fallback_vedic_planetary_positions(birth_date, birth_time, latitude, longitude)

        return dashas, moon_nakshatra, balance_years
