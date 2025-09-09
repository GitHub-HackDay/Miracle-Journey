# vimshottari_dasha_calculator.py
# Enhanced Vimshottari Dasha calculator with 5 levels (including Prana Dasha)

import ephem
from datetime import datetime, timedelta
import json
from typing import Dict, List, Tuple, Optional

# Fixed Vimshottari dasha years
DASHA_YEARS = {
    'Ketu': 7,
    'Venus': 20,
    'Sun': 6,
    'Moon': 10,
    'Mars': 7,
    'Rahu': 18,
    'Jupiter': 16,
    'Saturn': 19,
    'Mercury': 17
}

# Fixed dasha cycle order
DASHA_ORDER = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury']

# Nakshatra data with lords
NAKSHATRAS = [
    {'name': 'Ashwini', 'lord': 'Ketu', 'start': 0.0, 'end': 13.333333},
    {'name': 'Bharani', 'lord': 'Venus', 'start': 13.333333, 'end': 26.666667},
    {'name': 'Krittika', 'lord': 'Sun', 'start': 26.666667, 'end': 40.0},
    {'name': 'Rohini', 'lord': 'Moon', 'start': 40.0, 'end': 53.333333},
    {'name': 'Mrigashira', 'lord': 'Mars', 'start': 53.333333, 'end': 66.666667},
    {'name': 'Ardra', 'lord': 'Rahu', 'start': 66.666667, 'end': 80.0},
    {'name': 'Punarvasu', 'lord': 'Jupiter', 'start': 80.0, 'end': 93.333333},
    {'name': 'Pushya', 'lord': 'Saturn', 'start': 93.333333, 'end': 106.666667},
    {'name': 'Ashlesha', 'lord': 'Mercury', 'start': 106.666667, 'end': 120.0},
    {'name': 'Magha', 'lord': 'Ketu', 'start': 120.0, 'end': 133.333333},
    {'name': 'Purva Phalguni', 'lord': 'Venus', 'start': 133.333333, 'end': 146.666667},
    {'name': 'Uttara Phalguni', 'lord': 'Sun', 'start': 146.666667, 'end': 160.0},
    {'name': 'Hasta', 'lord': 'Moon', 'start': 160.0, 'end': 173.333333},
    {'name': 'Chitra', 'lord': 'Mars', 'start': 173.333333, 'end': 186.666667},
    {'name': 'Swati', 'lord': 'Rahu', 'start': 186.666667, 'end': 200.0},
    {'name': 'Vishakha', 'lord': 'Jupiter', 'start': 200.0, 'end': 213.333333},
    {'name': 'Anuradha', 'lord': 'Saturn', 'start': 213.333333, 'end': 226.666667},
    {'name': 'Jyeshtha', 'lord': 'Mercury', 'start': 226.666667, 'end': 240.0},
    {'name': 'Mula', 'lord': 'Ketu', 'start': 240.0, 'end': 253.333333},
    {'name': 'Purva Ashadha', 'lord': 'Venus', 'start': 253.333333, 'end': 266.666667},
    {'name': 'Uttara Ashadha', 'lord': 'Sun', 'start': 266.666667, 'end': 280.0},
    {'name': 'Shravana', 'lord': 'Moon', 'start': 280.0, 'end': 293.333333},
    {'name': 'Dhanishta', 'lord': 'Mars', 'start': 293.333333, 'end': 306.666667},
    {'name': 'Shatabhisha', 'lord': 'Rahu', 'start': 306.666667, 'end': 320.0},
    {'name': 'Purva Bhadrapada', 'lord': 'Jupiter', 'start': 320.0, 'end': 333.333333},
    {'name': 'Uttara Bhadrapada', 'lord': 'Saturn', 'start': 333.333333, 'end': 346.666667},
    {'name': 'Revati', 'lord': 'Mercury', 'start': 346.666667, 'end': 360.0}
]

def lahiri_ayanamsa(date):
    """
    Calculates Lahiri ayanamsa for a given date
    """
    y = date.year + (date.timetuple().tm_yday / 365.25)
    return 24.0 + (y - 2000) * 0.013968

def get_sidereal_moon_longitude(observer):
    """
    Calculates the sidereal longitude of the Moon
    """
    moon = ephem.Moon(observer)
    ecl = ephem.Ecliptic(moon)
    ayan = lahiri_ayanamsa(observer.date.datetime())
    sidereal_lon = (ecl.lon / ephem.degree) - ayan
    return sidereal_lon % 360

def get_moon_nakshatra(moon_longitude):
    """
    Determines the nakshatra and its lord based on Moon's longitude
    """
    for nakshatra in NAKSHATRAS:
        if nakshatra['start'] <= moon_longitude < nakshatra['end']:
            return {
                'name': nakshatra['name'],
                'lord': nakshatra['lord'],
                'longitude': moon_longitude,
                'start': nakshatra['start'],
                'end': nakshatra['end']
            }
    
    # Fallback for edge cases
    return {
        'name': 'Ashwini',
        'lord': 'Ketu',
        'longitude': moon_longitude,
        'start': 0.0,
        'end': 13.333333
    }

def get_starting_dasha_and_balance(moon_longitude):
    """
    Determines the starting dasha and balance period
    """
    nakshatra_info = get_moon_nakshatra(moon_longitude)
    start_dasha = nakshatra_info['lord']
    
    # Calculate balance
    nakshatra_size = 13.333333
    traveled_arc = moon_longitude - nakshatra_info['start']
    remaining_fraction = (nakshatra_size - traveled_arc) / nakshatra_size
    balance_days = remaining_fraction * DASHA_YEARS[start_dasha] * 365.25
    
    return start_dasha, balance_days, nakshatra_info

def generate_sub_dashas(start_date, years, level=1, max_level=5):
    """
    Recursively generates sub-dashas up to 5 levels:
    1. Mahadasha
    2. Antardasha (Bhukti)
    3. Pratyantardasha
    4. Sookshma
    5. Prana
    """
    if level > max_level:
        return []
    
    dashas = []
    total_days = years * 365.25
    current_start = start_date

    for lord in DASHA_ORDER:
        proportion = DASHA_YEARS[lord] / 120.0
        sub_days = total_days * proportion
        current_end = current_start + timedelta(days=sub_days)

        dasha_entry = {
            'lord': lord,
            'start': current_start.strftime("%Y-%m-%d"),
            'end': current_end.strftime("%Y-%m-%d"),
            'start_date': current_start,
            'end_date': current_end,
            'level': level,
            'level_name': get_level_name(level),
            'duration_years': sub_days / 365.25,
            'duration_days': sub_days,
            'children': []
        }

        if level < max_level:
            dasha_entry['children'] = generate_sub_dashas(
                current_start, 
                sub_days / 365.25, 
                level + 1, 
                max_level
            )

        dashas.append(dasha_entry)
        current_start = current_end

    return dashas

def get_level_name(level):
    """
    Returns the name of the dasha level
    """
    level_names = {
        1: 'Mahadasha',
        2: 'Antardasha',
        3: 'Pratyantardasha', 
        4: 'Sookshma',
        5: 'Prana'
    }
    return level_names.get(level, f'Level {level}')

def calculate_vimshottari_full(birth_datetime, lat, lon, max_level=5):
    """
    Calculates the complete Vimshottari dasha system with all 5 levels
    """
    observer = ephem.Observer()
    observer.lat, observer.lon = str(lat), str(lon)
    observer.date = birth_datetime

    moon_lon = get_sidereal_moon_longitude(observer)
    start_dasha, balance_days, nakshatra_info = get_starting_dasha_and_balance(moon_lon)

    # Calculate the complete 120-year cycle
    start_index = DASHA_ORDER.index(start_dasha)
    current_start = birth_datetime
    current_end = birth_datetime + timedelta(days=balance_days)

    # First dasha (with balance)
    all_dashas = [{
        'lord': start_dasha,
        'start': current_start.strftime("%Y-%m-%d"),
        'end': current_end.strftime("%Y-%m-%d"),
        'start_date': current_start,
        'end_date': current_end,
        'level': 1,
        'level_name': 'Mahadasha',
        'duration_years': balance_days / 365.25,
        'duration_days': balance_days,
        'is_balance_period': True,
        'children': generate_sub_dashas(current_start, balance_days / 365.25, 2, max_level)
    }]

    # Remaining dashas in the cycle
    for i in range(1, 9):
        lord = DASHA_ORDER[(start_index + i) % 9]
        years = DASHA_YEARS[lord]
        current_start = current_end
        current_end = current_start + timedelta(days=years * 365.25)
        
        all_dashas.append({
            'lord': lord,
            'start': current_start.strftime("%Y-%m-%d"),
            'end': current_end.strftime("%Y-%m-%d"),
            'start_date': current_start,
            'end_date': current_end,
            'level': 1,
            'level_name': 'Mahadasha',
            'duration_years': years,
            'duration_days': years * 365.25,
            'is_balance_period': False,
            'children': generate_sub_dashas(current_start, years, 2, max_level)
        })

    return {
        'dashas': all_dashas,
        'moon_nakshatra': nakshatra_info,
        'balance_years': balance_days / 365.25,
        'calculation_date': birth_datetime.strftime("%Y-%m-%d %H:%M:%S"),
        'coordinates': {'latitude': lat, 'longitude': lon}
    }

def get_current_dasha_periods(dashas, target_date=None):
    """
    Finds the current active dasha periods at all levels for a given date
    """
    if target_date is None:
        target_date = datetime.now()
    
    current_periods = {}
    
    def find_active_period(dasha_list, level):
        for dasha in dasha_list:
            if dasha['start_date'] <= target_date <= dasha['end_date']:
                current_periods[f'level_{level}'] = {
                    'lord': dasha['lord'],
                    'level_name': dasha['level_name'],
                    'start': dasha['start'],
                    'end': dasha['end'],
                    'duration_years': dasha['duration_years']
                }
                
                # Recursively find sub-periods
                if dasha['children']:
                    find_active_period(dasha['children'], level + 1)
                return True
        return False
    
    find_active_period(dashas, 1)
    return current_periods

def export_to_json(dasha_data, filename):
    """
    Exports the complete dasha data to JSON
    """
    # Convert datetime objects to strings for JSON serialization
    def serialize_datetime(obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        raise TypeError(f"Object of type {type(obj)} is not JSON serializable")
    
    with open(filename, "w", encoding="utf-8") as f:
        json.dump(dasha_data, f, indent=4, default=serialize_datetime)

# Example usage and testing
if __name__ == "__main__":
    try:
        # Test with sample birth data
        birth_str = "1992-12-10 14:20:00"
        birth_dt = datetime.strptime(birth_str, "%Y-%m-%d %H:%M:%S")
        lat, lon = 13.0827, 80.2707  # Chennai, India
        
        # Calculate complete dasha system
        dasha_data = calculate_vimshottari_full(birth_dt, lat, lon, max_level=5)
        
        # Get current periods
        current_periods = get_current_dasha_periods(dasha_data['dashas'])
        
        print("=== Vimshottari Dasha Calculation ===")
        print(f"Birth: {birth_str}")
        print(f"Location: {lat}, {lon}")
        print(f"Moon Nakshatra: {dasha_data['moon_nakshatra']['name']}")
        print(f"Balance at birth: {dasha_data['balance_years']:.2f} years")
        print("\n=== Current Active Periods ===")
        for level, period in current_periods.items():
            print(f"{period['level_name']}: {period['lord']} ({period['start']} to {period['end']})")
        
        # Export to JSON
        export_to_json(dasha_data, "complete_vimshottari_dasha.json")
        print("\nDasha data exported to complete_vimshottari_dasha.json")
        
    except ImportError:
        print("This program requires the 'PyEphem' library.")
        print("Please install it using: pip install pyephem")
    except Exception as e:
        print(f"An error occurred: {e}")
