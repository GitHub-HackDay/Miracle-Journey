import datetime
import pytz
import swisseph as swe

def calculate_gmt_offset(local_datetime, timezone_str):
    """
    Calculates the GMT/UTC offset in hours for a given local datetime and timezone.
    Positive values indicate timezones east of UTC; negative values west of UTC.
    """
    try:
        tz = pytz.timezone(timezone_str)
        localized_dt = tz.localize(local_datetime)
        utc_dt = localized_dt.astimezone(pytz.utc)
        offset_seconds = (localized_dt - utc_dt).total_seconds()
        return offset_seconds / 3600.0
    except pytz.UnknownTimeZoneError:
        print(
            f"Error: Unknown timezone '{timezone_str}'. Please enter a valid timezone from the IANA Time Zone Database (e.g., 'America/Los_Angeles', 'Asia/Kolkata')."
        )
        return None

def get_astrological_sign(degree):
    """
    Returns the astrological sign for a given sidereal degree.
    """
    if 0 <= degree < 30: return "Aries (Mesha)"
    elif 30 <= degree < 60: return "Taurus (Vrishabha)"
    elif 60 <= degree < 90: return "Gemini (Mithuna)"
    elif 90 <= degree < 120: return "Cancer (Karka)"
    elif 120 <= degree < 150: return "Leo (Simha)"
    elif 150 <= degree < 180: return "Virgo (Kanya)"
    elif 180 <= degree < 210: return "Libra (Tula)"
    elif 210 <= degree < 240: return "Scorpio (Vrischika)"
    elif 240 <= degree < 270: return "Sagittarius (Dhanu)"
    elif 270 <= degree < 300: return "Capricorn (Makara)"
    elif 300 <= degree < 330: return "Aquarius (Kumbha)"
    elif 330 <= degree < 360: return "Pisces (Meena)"
    else: return "Invalid Degree"

def get_sign_sanskrit(degree):
    """
    Returns the Sanskrit rasi name for a given sidereal degree.
    """
    mapping = [
        "Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya",
        "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena",
    ]
    if 0 <= degree < 360:
        return mapping[int(degree // 30)]
    return "Invalid"

NAKSHATRA_NAMES = [
    "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashirsha", "Ardra",
    "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
    "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
    "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishtha",
    "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"
]
# Vimshottari lords cycle: Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury (repeat)
NAKSHATRA_LORDS = [
    "Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"
] * 3

def get_nakshatra_info(sidereal_longitude):
    """
    Returns (nakshatra_name, nakshatra_lord) for a given sidereal longitude.
    """
    size = 360.0 / 27.0  # 13°20'
    idx = int((sidereal_longitude % 360.0) // size)
    name = NAKSHATRA_NAMES[idx]
    lord = NAKSHATRA_LORDS[idx]
    return name, lord

def get_dms(degree_float):
    """
    Converts a float degree value to Degrees, Minutes, Seconds format with carry handling.
    """
    degrees = int(degree_float)
    minutes_float = (degree_float - degrees) * 60
    minutes = int(minutes_float)
    seconds_float = (minutes_float - minutes) * 60
    seconds = int(round(seconds_float))

    # Handle rounding overflow (e.g., 59.999.. -> 60 seconds)
    if seconds == 60:
        seconds = 0
        minutes += 1
    if minutes == 60:
        minutes = 0
        degrees += 1
    # Normalize degrees to [0,360) to be safe
    degrees = degrees % 360

    return f"{degrees}° {minutes}' {seconds}\""

def calculate_vedic_chart(birth_data):
    """
    Calculates a Vedic birth chart using UTC conversion and Lahiri ayanamsa.
    Outputs are sidereal-only for planets, ascendant, and houses.

    Accepted inputs (support both styles):
      - Modern style (strings): birth_date 'YYYY-MM-DD', birth_time 'HH:MM' or 'HH:MM:SS'
      - Legacy style (numbers): year, month, day, hour, minute, optional second
      - Common fields: latitude, longitude, timezone_str or timezone, optional birth_place

    Returns structured data with sidereal positions (planets, ascendant, houses).
    """
    try:
        # 1) Parse date/time and convert to UTC
        geo_lat = float(birth_data['latitude'])
        geo_lon = float(birth_data['longitude'])
        timezone_str = birth_data.get('timezone_str') or birth_data.get('timezone') or 'UTC'

        if 'birth_date' in birth_data and 'birth_time' in birth_data:
            birth_date_str = birth_data['birth_date']
            birth_time_str = birth_data['birth_time']
            fmt = '%Y-%m-%d %H:%M:%S' if len(birth_time_str.split(':')) == 3 else '%Y-%m-%d %H:%M'
            naive_dt = datetime.datetime.strptime(f"{birth_date_str} {birth_time_str}", fmt)
        else:
            year = int(birth_data['year']); month = int(birth_data['month']); day = int(birth_data['day'])
            hour = int(birth_data['hour']); minute = int(birth_data['minute']); second = int(birth_data.get('second', 0))
            naive_dt = datetime.datetime(year, month, day, hour, minute, second)

        try:
            local_tz = pytz.timezone(timezone_str)
        except pytz.UnknownTimeZoneError:
            local_tz = pytz.utc; timezone_str = 'UTC'
        local_dt = local_tz.localize(naive_dt)
        utc_dt = local_dt.astimezone(pytz.utc)

        # 2) UTC -> Julian Day
        dayfrac = utc_dt.hour + utc_dt.minute / 60.0 + getattr(utc_dt, 'second', 0) / 3600.0
        jd_ut = swe.julday(utc_dt.year, utc_dt.month, utc_dt.day, dayfrac)

        # 3) Ayanamsa (Lahiri)
        swe.set_sid_mode(swe.SIDM_LAHIRI)
        try:
            ayanamsa = swe.get_ayanamsa_ut(jd_ut)
        except AttributeError:
            jd_et = jd_ut + (swe.deltat(jd_ut) / 86400.0)
            ayanamsa = swe.get_ayanamsa(jd_et)

        # 4) Planets (sidereal)
        planet_list = [
            (swe.SUN, 'Sun'), (swe.MOON, 'Moon'), (swe.MERCURY, 'Mercury'), (swe.VENUS, 'Venus'), (swe.MARS, 'Mars'),
            (swe.JUPITER, 'Jupiter'), (swe.SATURN, 'Saturn'), (swe.URANUS, 'Uranus'), (swe.NEPTUNE, 'Neptune'), (swe.PLUTO, 'Pluto'),
            (swe.MEAN_NODE, 'Rahu')
        ]
        planetary_data = []
        for code, name in planet_list:
            res = swe.calc_ut(jd_ut, code, swe.FLG_SWIEPH | swe.FLG_SPEED)
            xx = res[0] if isinstance(res, tuple) else res
            lon_trop = float(xx[0]) % 360.0
            lat = float(xx[1]); dist = float(xx[2])
            speed_lon = float(xx[3]) if len(xx) > 3 else 0.0
            sid_lon = (lon_trop - ayanamsa) % 360.0
            sign_en = get_astrological_sign(sid_lon).split(' (')[0]
            deg_in_sign = sid_lon % 30.0
            rasi_sans = get_sign_sanskrit(sid_lon)
            nak_name, nak_lord = get_nakshatra_info(sid_lon)
            planetary_data.append({
                'name': name,
                'sidereal_longitude': sid_lon,
                'longitude': sid_lon,
                'sidereal_dms': get_dms(sid_lon),
                'dms': get_dms(sid_lon),
                'sidereal_sign': sign_en,
                'sign': sign_en,
                'degree_in_sign': deg_in_sign,
                'degree': deg_in_sign,
                'retrograde': bool(speed_lon < 0),
                'latitude': lat,
                'distance': dist,
                'position_dms': get_dms(sid_lon),
                'degree_dms': get_dms(deg_in_sign),
                'rasi': rasi_sans,
                'rasi_lord': get_sign_ruler(sign_en),
                'nakshatra': nak_name,
                'nakshatra_lord': nak_lord,
            })

        # Ketu from Rahu
        rahu = next((p for p in planetary_data if p['name'] == 'Rahu'), None)
        if rahu:
            ketu_lon = (rahu['sidereal_longitude'] + 180.0) % 360.0
            ketu_deg = ketu_lon % 30.0
            k_sign = get_astrological_sign(ketu_lon).split(' (')[0]
            k_rasi = get_sign_sanskrit(ketu_lon)
            k_nak, k_lord = get_nakshatra_info(ketu_lon)
            planetary_data.append({
                'name': 'Ketu',
                'sidereal_longitude': ketu_lon,
                'longitude': ketu_lon,
                'sidereal_dms': get_dms(ketu_lon),
                'dms': get_dms(ketu_lon),
                'sidereal_sign': k_sign,
                'sign': k_sign,
                'degree_in_sign': ketu_deg,
                'degree': ketu_deg,
                'retrograde': True,
                'latitude': rahu.get('latitude', 0.0),
                'distance': rahu.get('distance', 0.0),
                'position_dms': get_dms(ketu_lon),
                'degree_dms': get_dms(ketu_deg),
                'rasi': k_rasi,
                'rasi_lord': get_sign_ruler(k_sign),
                'nakshatra': k_nak,
                'nakshatra_lord': k_lord,
            })

        # 5) Ascendant (sidereal)
        cusps, ascmc = swe.houses_ex(jd_ut, geo_lat, geo_lon, b'P')
        asc_trop = float(ascmc[0])
        asc_sid = (asc_trop - ayanamsa) % 360.0
        asc_sign = get_astrological_sign(asc_sid).split(' (')[0]
        asc_deg = asc_sid % 30.0
        asc_lord = get_sign_ruler(asc_sign)
        asc_rasi = get_sign_sanskrit(asc_sid)
        asc_nak, asc_nak_lord = get_nakshatra_info(asc_sid)
        ascendant_info = {
            'sidereal_longitude': asc_sid,
            'longitude': asc_sid,
            'sidereal_dms': get_dms(asc_sid),
            'dms': get_dms(asc_sid),
            'sidereal_sign': asc_sign,
            'sign': asc_sign,
            'degree_in_sign': asc_deg,
            'degree': asc_deg,
            'lord': asc_lord,
            'position_dms': get_dms(asc_sid),
            'degree_dms': get_dms(asc_deg),
            'rasi': asc_rasi,
            'rasi_lord': asc_lord,
            'nakshatra': asc_nak,
            'nakshatra_lord': asc_nak_lord,
        }

        # 6) Bhava Chalit (Equal) houses from Ascendant degree
        houses = []
        for i in range(1, 13):
            cusp = (asc_sid + (i - 1) * 30.0) % 360.0
            sign_name = get_astrological_sign(cusp).split(' (')[0]
            house_entry = {
                'number': i,
                'cusp_longitude': cusp,
                'start_longitude': cusp,
                'end_longitude': (cusp + 30.0) % 360.0,
                'sign_at_cusp': sign_name,
                'lord': get_sign_ruler(sign_name),
                # frontend compatibility
                'longitude': cusp,
                'sign': sign_name,
                'degree': cusp % 30.0,
            }
            houses.append(house_entry)

        # Assign houses to planets
        for p in planetary_data:
            p['house'] = calculate_house_from_ascendant(p['sidereal_longitude'], asc_sid)

        return {
            'planets': planetary_data,
            'ascendant': ascendant_info,
            'houses': houses,
            'ayanamsa': ayanamsa,
            'chart_details': {
                'birth_date': local_dt.date().isoformat(),
                'birth_time': local_dt.time().replace(microsecond=0).isoformat(),
                'birth_place': birth_data.get('birth_place', 'Unknown'),
                'latitude': geo_lat,
                'longitude': geo_lon,
                'timezone': timezone_str,
                'calculation_method': 'Swiss Ephemeris (Lahiri)',
                'house_system': 'Bhava Chalit (Equal from Ascendant degree)',
                'ayanamsa_value': ayanamsa,
            },
            'success': True,
        }
    except Exception as e:
        return {
            'error': f'Failed to calculate Vedic chart: {str(e)}',
            'success': False,
            'planets': [],
            'houses': [],
            'ascendant': None,
            'chart_details': {},
        }

def calculate_house_from_ascendant(planet_longitude, ascendant_longitude):
    """
    Calculate house number using Bhava Chalit (Equal) system from Ascendant degree.

    Logic: measure angular separation from Ascendant (sidereal) to planet,
    assign house by 30° segments starting at the Ascendant degree.
    """
    if ascendant_longitude is None:
        return 1  # Default to 1st house

    diff = (planet_longitude - ascendant_longitude) % 360.0
    house = int(diff // 30.0) + 1
    return house

def get_sign_names():
    """
    Returns list of zodiac sign names without Sanskrit names
    """
    return [
        "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
        "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"
    ]

def get_sign_ruler(sign):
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
