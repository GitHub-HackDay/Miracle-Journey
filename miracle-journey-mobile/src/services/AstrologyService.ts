// API service for astrology-related requests
export interface BirthData {
  birth_date: string;
  birth_time: string;
  birth_place: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface Planet {
  name: string;
  longitude: number;
  latitude: number;
  sign: string;
  degree: number;
  house: number;
  retrograde: boolean;
  lord?: string;
  // Optional detailed fields (sidereal-only) provided by backend
  dms?: string; // full sidereal position in DMS
  degree_dms?: string; // in-sign DMS
  rasi?: string; // Sanskrit rasi name
  rasi_lord?: string; // traditional sign lord
  nakshatra?: string;
  nakshatra_lord?: string;
}

export interface House {
  number: number;
  sign: string;
  degree: number;
  longitude: number;
  lord: string;
}

export interface Aspect {
  planet1: string;
  planet2: string;
  aspect: string;
  orb: number;
  strength: string;
  exact_angle?: number;
  applying?: boolean;
}

export interface BirthChart {
  planets: Planet[];
  houses: House[];
  aspects: Aspect[];
  ascendant?: {
    longitude: number;
    sign: string;
    degree: number;
    lord: string;
    // Optional detailed fields to align with backend
    dms?: string;
    degree_dms?: string;
    rasi?: string;
    rasi_lord?: string;
    nakshatra?: string;
    nakshatra_lord?: string;
  };
  midheaven?: {
    longitude: number;
    sign: string;
    degree: number;
    lord: string;
  };
  chart_details?: {
    birth_date: string;
    birth_time: string;
    birth_place: string;
    latitude: number;
    longitude: number;
    timezone: string;
    ayanamsa_value?: number;
    calculation_method?: string;
  };
  error?: string;
}

// Backend API URL - update this when backend is deployed
const API_BASE_URL = __DEV__
  ? "http://localhost:8000/api" // Development
  : "https://your-backend-url.com/api"; // Production

class AstrologyService {
  static async generateBirthChart(birthData: BirthData): Promise<BirthChart> {
    try {
      const response = await fetch(`${API_BASE_URL}/birth-chart-public/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(birthData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error generating birth chart:", error);

      // Return mock data for development when backend is not available
      return this.generateMockBirthChart(birthData);
    }
  }

  static async getDailyHoroscope(
    sign: string,
    date?: string
  ): Promise<{
    sign: string;
    date: string;
    horoscope: string;
    generated_at: string;
  }> {
    try {
      const dateParam = date || new Date().toISOString().split("T")[0];
      const response = await fetch(
        `${API_BASE_URL}/daily-horoscope/?sign=${sign}&date=${dateParam}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error fetching horoscope:", error);

      // Return mock horoscope
      return {
        sign: sign.charAt(0).toUpperCase() + sign.slice(1),
        date: date || new Date().toISOString().split("T")[0],
        horoscope: `Today brings exciting opportunities for ${sign}. The cosmic energies are aligned in your favor.`,
        generated_at: new Date().toISOString(),
      };
    }
  }

  static async sendChatMessage(message: string): Promise<{
    message: string;
    timestamp: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/ai-chat-message/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error sending chat message:", error);

      // Return mock response
      return {
        message: `Thank you for your question about "${message}". The stars suggest that this is a time for reflection and patience. Trust your intuition as you navigate this situation.`,
        timestamp: new Date().toISOString(),
      };
    }
  }

  // Mock data generator for development
  private static generateMockBirthChart(birthData: BirthData): BirthChart {
    const zodiacSigns = [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces",
    ];

    const planetNames = [
      "Sun",
      "Moon",
      "Mercury",
      "Venus",
      "Mars",
      "Jupiter",
      "Saturn",
      "Uranus",
      "Neptune",
      "Pluto",
    ];

    // Generate realistic planetary positions based on birth date
    const birthDate = new Date(birthData.birth_date);
    const dayOfYear = Math.floor(
      (birthDate.getTime() -
        new Date(birthDate.getFullYear(), 0, 0).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    const planets: Planet[] = planetNames.map((name, index) => {
      let longitude: number;

      // Generate more realistic positions based on planetary movements
      switch (name) {
        case "Sun":
          longitude = ((dayOfYear - 80) * 0.986 + 360) % 360; // Sun moves ~1° per day
          break;
        case "Moon":
          longitude = (dayOfYear * 13.176 + index * 30) % 360; // Moon moves ~13° per day
          break;
        case "Mercury":
          longitude = (dayOfYear * 4.092 + index * 15) % 360; // ~88 day orbit
          break;
        case "Venus":
          longitude = (dayOfYear * 1.602 + index * 20) % 360; // ~225 day orbit
          break;
        case "Mars":
          longitude =
            (dayOfYear * 0.524 + birthDate.getFullYear() * 0.5 + index * 25) %
            360; // ~687 day orbit
          break;
        default:
          longitude =
            (dayOfYear * 0.1 + index * 30 + birthDate.getFullYear() * 0.1) %
            360;
      }

      const signIndex = Math.floor(longitude / 30);
      const sign = zodiacSigns[signIndex];
      const degree = longitude % 30;
      const house = Math.floor(longitude / 30) + 1;
      const signRulers: { [key: string]: string } = {
        Aries: "Mars",
        Taurus: "Venus",
        Gemini: "Mercury",
        Cancer: "Moon",
        Leo: "Sun",
        Virgo: "Mercury",
        Libra: "Venus",
        Scorpio: "Mars",
        Sagittarius: "Jupiter",
        Capricorn: "Saturn",
        Aquarius: "Saturn",
        Pisces: "Jupiter",
      };

      return {
        name,
        longitude,
        latitude: name === "Sun" ? 0 : (Math.random() - 0.5) * 4, // Sun always on ecliptic
        sign,
        degree,
        house: house > 12 ? house - 12 : house,
        retrograde:
          ["Mercury", "Venus", "Mars"].includes(name) && Math.random() < 0.2,
        lord: signRulers[sign] || "Sun",
      };
    });

    // Generate houses
    const ascendantLongitude = (dayOfYear * 0.986 + 90) % 360;
    const houses: House[] = Array.from({ length: 12 }, (_, i) => {
      const houseLongitude = (ascendantLongitude + i * 30) % 360;
      const signIndex = Math.floor(houseLongitude / 30);
      const sign = zodiacSigns[signIndex];
      const degree = houseLongitude % 30;

      const signRulers: { [key: string]: string } = {
        Aries: "Mars",
        Taurus: "Venus",
        Gemini: "Mercury",
        Cancer: "Moon",
        Leo: "Sun",
        Virgo: "Mercury",
        Libra: "Venus",
        Scorpio: "Mars",
        Sagittarius: "Jupiter",
        Capricorn: "Saturn",
        Aquarius: "Saturn",
        Pisces: "Jupiter",
      };

      return {
        number: i + 1,
        sign,
        degree,
        longitude: houseLongitude,
        lord: signRulers[sign] || "Sun",
      };
    });

    // Generate aspects
    const aspects: Aspect[] = [];
    const aspectTypes = [
      "Conjunction",
      "Sextile",
      "Square",
      "Trine",
      "Opposition",
    ];
    const aspectAngles = [0, 60, 90, 120, 180];
    const aspectOrbs = [8, 4, 6, 6, 8];

    for (let i = 0; i < planets.length; i++) {
      for (let j = i + 1; j < planets.length; j++) {
        const planet1 = planets[i];
        const planet2 = planets[j];

        let angleDiff = Math.abs(planet1.longitude - planet2.longitude);
        if (angleDiff > 180) angleDiff = 360 - angleDiff;

        for (let k = 0; k < aspectTypes.length; k++) {
          const aspectAngle = aspectAngles[k];
          const orb = aspectOrbs[k];

          if (Math.abs(angleDiff - aspectAngle) <= orb) {
            const orbAmount = Math.abs(angleDiff - aspectAngle);
            aspects.push({
              planet1: planet1.name,
              planet2: planet2.name,
              aspect: aspectTypes[k],
              orb: parseFloat(orbAmount.toFixed(2)),
              strength:
                orbAmount <= orb * 0.5
                  ? "Strong"
                  : orbAmount <= orb * 0.75
                  ? "Moderate"
                  : "Weak",
              exact_angle: parseFloat(angleDiff.toFixed(2)),
              applying: angleDiff < aspectAngle,
            });
            break;
          }
        }
      }
    }

    const ascendantSignIndex = Math.floor(ascendantLongitude / 30);
    const ascendantSign = zodiacSigns[ascendantSignIndex];

    return {
      planets,
      houses,
      aspects,
      ascendant: {
        longitude: ascendantLongitude,
        sign: ascendantSign,
        degree: ascendantLongitude % 30,
        lord: houses[0].lord,
      },
      midheaven: {
        longitude: (ascendantLongitude + 90) % 360,
        sign: zodiacSigns[Math.floor(((ascendantLongitude + 90) % 360) / 30)],
        degree: (ascendantLongitude + 90) % 30,
        lord: "Sun", // Simplified
      },
      chart_details: {
        birth_date: birthData.birth_date,
        birth_time: birthData.birth_time,
        birth_place: birthData.birth_place,
        latitude: 28.6139, // Default coordinates (New Delhi)
        longitude: 77.209,
        timezone: "Asia/Kolkata",
        ayanamsa_value: 23.717956, // Typical Lahiri ayanamsa value
        calculation_method: "Mock data (Swiss Ephemeris with Lahiri Ayanamsa)",
      },
    };
  }
}

export default AstrologyService;
