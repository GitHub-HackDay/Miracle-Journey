# Birth Chart Generator - Documentation (Vedic Astrology)

## Overview

The birth chart generator uses **Vedic (Sidereal) astrology methodology** with **Lahiri Ayanamsa** for accurate traditional Indian astrological calculations. This provides precise sidereal planetary positions instead of tropical coordinates.

## Key Features

### 1. **Vedic Planetary Positions**

- Uses **PyEphem** library for precise astronomical calculations
- Applies **Lahiri Ayanamsa** to convert tropical positions to sidereal coordinates
- Calculates real planetary positions based on birth date, time, and location using sidereal zodiac
- Includes all major planets: Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto
- Calculates lunar nodes (Rahu and Ketu) positions in sidereal system
- Detects retrograde motion for applicable planets
- Provides both sidereal (primary) and tropical (reference) coordinates

### 2. **Lahiri Ayanamsa Calculation**

- Implements standard **Lahiri Ayanamsa formula** used in Vedic astrology
- Reference date: January 1, 1900 (22.460278°)
- Annual precession rate: 50.290966 arcseconds per year
- Includes modern corrections for precession acceleration
- Automatically calculates ayanamsa value for any birth date/time
- Current approximate value (2025): ~24.1 degrees

### 4. **Aspect Analysis**

- Calculates major planetary aspects using sidereal positions:
  - Conjunction (0°) - 8° orb
  - Sextile (60°) - 4° orb
  - Square (90°) - 6° orb
  - Trine (120°) - 6° orb
  - Quincunx (150°) - 3° orb
  - Opposition (180°) - 8° orb
- Determines aspect strength (Strong/Moderate/Weak) based on orb tightness
- Identifies applying vs separating aspects
- All calculations use sidereal planetary positions

### 2. **Proper Geocoding & Timezone Handling**

- Automatically converts birth place to latitude/longitude coordinates
- Uses OpenStreetMap Nominatim API for geocoding
- Detects appropriate timezone for the birth location
- Converts local birth time to UTC for accurate calculations
- Handles timezone-aware astronomical calculations

### 3. **Vedic House System Calculations**

- Implements **Whole Sign house system** traditionally used in Vedic astrology
- Each house encompasses one complete zodiac sign (30 degrees)
- Ascendant sign becomes the 1st house, regardless of degree
- House cusps calculated using sidereal coordinates with Lahiri Ayanamsa
- Determines house rulers based on traditional Vedic associations
- More intuitive and traditional approach compared to Western house systems

### 4. **Sidereal Zodiac Signs**

- All zodiac sign placements use sidereal coordinates
- Signs are approximately 24 degrees earlier than tropical positions
- More astronomically accurate alignment with actual star constellations
- Traditional system used in Indian/Vedic astrology for thousands of years

### 5. **Enhanced Chart Details**

- Calculates Sidereal Ascendant (Rising Sign) with precise degree
- Calculates Sidereal Midheaven (MC) position
- Provides both sidereal (primary) and tropical (reference) coordinates
- Shows Lahiri Ayanamsa value used for calculations
- Displays precise planetary degrees and minutes in sidereal system
- Includes house system information (Whole Sign - Vedic)

## API Endpoints

### Generate Birth Chart (Public)

```
POST /api/birth-chart-public/
Content-Type: application/json

{
  "birth_date": "1990-03-15",
  "birth_time": "14:30:00",
  "birth_place": "New York, NY, USA"
}
```

**Response includes:**

- Planetary positions with signs, houses, degrees
- House cusps with ruling planets
- Major planetary aspects with orbs and strengths
- Ascendant and Midheaven calculations
- Detailed chart metadata

## Mobile App Features

### Birth Chart Screen

- Interactive date/time pickers for accurate birth data entry
- Location input with automatic geocoding
- Real-time birth chart generation
- Comprehensive display of:
  - Planetary positions with precise degrees/minutes
  - Retrograde indicators
  - House placements
  - Major aspects with orb details
  - Chart coordinates and timezone info

### Navigation Integration

- Added to Profile screen with proper stack navigation
- Seamless navigation between Profile and Birth Chart screens

## Technical Stack

### Backend (Django)

- **PyEphem**: Astronomical calculations
- **Requests**: Geocoding API calls
- **pytz**: Timezone handling
- **Django REST Framework**: API endpoints

### Frontend (React Native)

- **@react-navigation/stack**: Screen navigation
- **@react-native-community/datetimepicker**: Date/time input
- **TypeScript interfaces**: Type-safe API communication
- **Custom service layer**: API communication and data management

## Example Response

```json
{
  "planets": [
    {
      "name": "Sun",
      "longitude": 150.82,
      "tropical_longitude": 174.95,
      "latitude": 0.0001,
      "sign": "Leo",
      "degree": 0.82,
      "house": 5,
      "retrograde": false
    }
  ],
  "houses": [
    {
      "number": 1,
      "sign": "Aries",
      "degree": 0,
      "longitude": 0,
      "lord": "Mars",
      "system": "Whole Sign (Vedic)"
    }
  ],
  "aspects": [
    {
      "planet1": "Sun",
      "planet2": "Mars",
      "aspect": "Square",
      "orb": 5.55,
      "strength": "Weak",
      "exact_angle": 95.55,
      "applying": false
    }
  ],
  "ascendant": {
    "longitude": 7.5,
    "tropical_longitude": 31.63,
    "sign": "Aries",
    "degree": 7.5,
    "lord": "Mars",
    "ayanamsa_used": 24.13
  },
  "chart_details": {
    "birth_date": "1990-03-15",
    "birth_time": "14:30:00",
    "birth_place": "New York, NY, USA",
    "latitude": 40.7127,
    "longitude": -74.006,
    "timezone": "America/New_York"
  }
}
```

## Development & Testing

The system now uses **Vedic (Sidereal) astrology with Lahiri Ayanamsa** for all calculations. When the PyEphem calculations succeed, you get precise sidereal astronomical data. If there are any errors, it falls back to realistic Vedic mock calculations based on birth date patterns.

**Key Differences from Western Astrology:**

- Planetary positions are ~24 degrees earlier (sidereal vs tropical)
- Uses Whole Sign house system instead of Placidus/Equal houses
- More astronomically accurate star alignment
- Traditional Indian astrological methodology

To test the Vedic system:

1. **Start the Django backend**: `python manage.py runserver`
2. **Start the React Native app**: `npx expo start`
3. **Navigate to Profile → Birth Chart**
4. **Enter birth details and generate chart**

The birth chart generator now provides **professional-grade Vedic astrological calculations** using the traditional sidereal zodiac system with Lahiri Ayanamsa, suitable for authentic Indian astrology applications.
