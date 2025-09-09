export interface LocationSuggestion {
  name: string;
  fullName: string;
  country: string;
  region?: string;
  lat?: number;
  lon?: number;
}

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
  timezone: string;
  display_name: string;
}

interface NominatimResult {
  place_id: number;
  licence: string;
  osm_type: string;
  osm_id: number;
  boundingbox: string[];
  lat: string;
  lon: string;
  display_name: string;
  class: string;
  type: string;
  importance: number;
}

import { searchLocalCitiesAsync, formatLocalDisplay } from "./LocalCityIndex";
import { LocationConfig } from "../config/location";

class LocationService {
  private static readonly NOMINATIM_BASE_URL =
    "https://nominatim.openstreetmap.org";
  private static readonly CACHE_DURATION = LocationConfig.cacheTTLms;
  private static cache = new Map<
    string,
    { data: string[]; timestamp: number }
  >();

  // Fallback locations for offline or when API fails (expanded set)
  private static fallbackLocations: string[] = [
    "New York, NY, USA",
    "Los Angeles, CA, USA",
    "Chicago, IL, USA",
    "Houston, TX, USA",
    "Phoenix, AZ, USA",
    "Philadelphia, PA, USA",
    "San Antonio, TX, USA",
    "San Diego, CA, USA",
    "Dallas, TX, USA",
    "San Jose, CA, USA",
    "London, England, UK",
    "Birmingham, England, UK",
    "Manchester, England, UK",
    "Glasgow, Scotland, UK",
    "Edinburgh, Scotland, UK",
    "Paris, France",
    "Marseille, France",
    "Lyon, France",
    "Toulouse, France",
    "Nice, France",
    "Tokyo, Japan",
    "Osaka, Japan",
    "Kyoto, Japan",
    "Yokohama, Japan",
    "Nagoya, Japan",
    "Mumbai, Maharashtra, India",
    "Delhi, India",
    "Bangalore, Karnataka, India",
    "Chennai, Tamil Nadu, India",
    "Kolkata, West Bengal, India",
    "Hyderabad, Telangana, India",
    "Pune, Maharashtra, India",
    "Ahmedabad, Gujarat, India",
    "Chandigarh, India",
    "Sydney, NSW, Australia",
    "Melbourne, VIC, Australia",
    "Brisbane, QLD, Australia",
    "Perth, WA, Australia",
    "Adelaide, SA, Australia",
    "Toronto, ON, Canada",
    "Vancouver, BC, Canada",
    "Montreal, QC, Canada",
    "Calgary, AB, Canada",
    "Ottawa, ON, Canada",
    "Berlin, Germany",
    "Hamburg, Germany",
    "Munich, Germany",
    "Cologne, Germany",
    "Frankfurt, Germany",
  ];

  static async getLocationCoordinates(
    location: string
  ): Promise<LocationCoordinates | null> {
    try {
      // Call Nominatim API to get coordinates
      const response = await fetch(
        `${this.NOMINATIM_BASE_URL}/search?` +
          new URLSearchParams({
            q: location,
            format: "json",
            addressdetails: "1",
            limit: "1",
            "accept-language": "en",
          }),
        {
          headers: {
            "User-Agent": "AstrologyApp/1.0",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const results: NominatimResult[] = await response.json();

      if (results.length > 0) {
        const result = results[0];
        const latitude = parseFloat(result.lat);
        const longitude = parseFloat(result.lon);

        // Estimate timezone from coordinates (simplified)
        const timezone = this.estimateTimezone(latitude, longitude);

        return {
          latitude,
          longitude,
          timezone,
          display_name: this.formatDisplayName(result.display_name),
        };
      }

      return null;
    } catch (error) {
      console.warn("Error getting coordinates for location:", error);

      // Return fallback coordinates for major cities
      const fallbackCoords = this.getFallbackCoordinates(location);
      if (fallbackCoords) {
        return fallbackCoords;
      }

      return null;
    }
  }

  private static estimateTimezone(latitude: number, longitude: number): string {
    // Simplified timezone estimation based on longitude
    // For production, use a proper timezone API

    // Special cases for India
    if (longitude >= 68 && longitude <= 97 && latitude >= 8 && latitude <= 37) {
      return "Asia/Kolkata";
    }

    // US timezones
    if (
      latitude >= 24 &&
      latitude <= 49 &&
      longitude >= -125 &&
      longitude <= -66
    ) {
      if (longitude >= -125 && longitude <= -120) return "America/Los_Angeles";
      if (longitude >= -120 && longitude <= -104) return "America/Denver";
      if (longitude >= -104 && longitude <= -87) return "America/Chicago";
      if (longitude >= -87 && longitude <= -66) return "America/New_York";
    }

    // Europe
    if (
      latitude >= 36 &&
      latitude <= 71 &&
      longitude >= -10 &&
      longitude <= 40
    ) {
      if (longitude >= -1 && longitude <= 2) return "Europe/London";
      if (longitude >= 2 && longitude <= 15) return "Europe/Paris";
      if (longitude >= 15 && longitude <= 30) return "Europe/Berlin";
    }

    // Australia
    if (
      latitude >= -44 &&
      latitude <= -10 &&
      longitude >= 113 &&
      longitude <= 154
    ) {
      if (longitude >= 113 && longitude <= 129) return "Australia/Perth";
      if (longitude >= 129 && longitude <= 138) return "Australia/Adelaide";
      if (longitude >= 138 && longitude <= 154) return "Australia/Sydney";
    }

    // Rough UTC offset calculation
    const utcOffset = Math.round(longitude / 15);
    const offsetMap: { [key: number]: string } = {
      "-12": "Pacific/Wake",
      "-8": "America/Los_Angeles",
      "-5": "America/New_York",
      "0": "UTC",
      "1": "Europe/Paris",
      "5": "Asia/Karachi",
      "8": "Asia/Shanghai",
      "9": "Asia/Tokyo",
      "10": "Australia/Sydney",
    };

    return offsetMap[utcOffset] || "UTC";
  }

  private static getFallbackCoordinates(
    location: string
  ): LocationCoordinates | null {
    const locationLower = location.toLowerCase();

    // Major cities with coordinates and timezones
    const fallbackCities: { [key: string]: LocationCoordinates } = {
      "new york": {
        latitude: 40.7128,
        longitude: -74.006,
        timezone: "America/New_York",
        display_name: "New York, NY, USA",
      },
      "los angeles": {
        latitude: 34.0522,
        longitude: -118.2437,
        timezone: "America/Los_Angeles",
        display_name: "Los Angeles, CA, USA",
      },
      london: {
        latitude: 51.5074,
        longitude: -0.1278,
        timezone: "Europe/London",
        display_name: "London, England, UK",
      },
      paris: {
        latitude: 48.8566,
        longitude: 2.3522,
        timezone: "Europe/Paris",
        display_name: "Paris, France",
      },
      tokyo: {
        latitude: 35.6762,
        longitude: 139.6503,
        timezone: "Asia/Tokyo",
        display_name: "Tokyo, Japan",
      },
      mumbai: {
        latitude: 19.076,
        longitude: 72.8777,
        timezone: "Asia/Kolkata",
        display_name: "Mumbai, Maharashtra, India",
      },
      delhi: {
        latitude: 28.6139,
        longitude: 77.209,
        timezone: "Asia/Kolkata",
        display_name: "Delhi, India",
      },
      bangalore: {
        latitude: 12.9716,
        longitude: 77.5946,
        timezone: "Asia/Kolkata",
        display_name: "Bangalore, Karnataka, India",
      },
      chennai: {
        latitude: 13.0827,
        longitude: 80.2707,
        timezone: "Asia/Kolkata",
        display_name: "Chennai, Tamil Nadu, India",
      },
      kolkata: {
        latitude: 22.5726,
        longitude: 88.3639,
        timezone: "Asia/Kolkata",
        display_name: "Kolkata, West Bengal, India",
      },
      sydney: {
        latitude: -33.8688,
        longitude: 151.2093,
        timezone: "Australia/Sydney",
        display_name: "Sydney, NSW, Australia",
      },
      toronto: {
        latitude: 43.6532,
        longitude: -79.3832,
        timezone: "America/Toronto",
        display_name: "Toronto, ON, Canada",
      },
    };

    for (const [city, coords] of Object.entries(fallbackCities)) {
      if (locationLower.includes(city)) {
        return coords;
      }
    }

    return null;
  }

  static async searchLocations(query: string): Promise<string[]> {
    if (query.length < 2) return [];

    const normalizedQuery = query.toLowerCase().trim();
    const cacheKey = normalizedQuery;

    // Check cache first
    const cached = this.cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      return cached.data;
    }

    // 1) Local index depending on mode
    if (LocationConfig.mode !== "online") {
      try {
        const local = await searchLocalCitiesAsync(query, 10);
        if (local.length > 0) {
          this.cache.set(cacheKey, { data: local, timestamp: Date.now() });
          return local;
        }
      } catch {}
    }

    // 2) Nominatim if allowed by mode
    if (LocationConfig.mode === "offline") {
      return this.getFallbackSuggestions(query);
    }
    try {
      // Call Nominatim API
      const response = await fetch(
        `${this.NOMINATIM_BASE_URL}/search?` +
          new URLSearchParams({
            q: query,
            format: "json",
            addressdetails: "1",
            limit: "8",
            countrycodes: (LocationConfig.countryCodes || []).join(","),
            "accept-language": "en",
          }),
        {
          headers: {
            "User-Agent": "AstrologyApp/1.0 (your-email@example.com)", // Required by Nominatim
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const results: NominatimResult[] = await response.json();

      const suggestions = results
        .filter(
          (result) =>
            // Filter for cities, towns, villages, etc.
            [
              "city",
              "town",
              "village",
              "municipality",
              "borough",
              "suburb",
            ].includes(result.type) || ["place"].includes(result.class)
        )
        .map((result) => this.formatDisplayName(result.display_name))
        .filter((name, index, arr) => arr.indexOf(name) === index) // Remove duplicates
        .slice(0, 8);

      // Cache the results
      this.cache.set(cacheKey, {
        data: suggestions,
        timestamp: Date.now(),
      });

      return suggestions.length > 0
        ? suggestions
        : this.getFallbackSuggestions(query);
    } catch (error) {
      // Check if this is a CORS error (common in web browsers)
      const isCorsError =
        error instanceof TypeError &&
        (error.message.includes("Failed to fetch") ||
          error.message.includes("CORS") ||
          error.message.includes("Access to fetch"));

      if (isCorsError) {
        console.warn(
          "CORS error detected - switching to offline mode for this session"
        );
        // You could also dynamically update LocationConfig.mode here if needed
      } else {
        console.warn("Location API error:", error);
      }

      // Return fallback suggestions on error
      return this.getFallbackSuggestions(query);
    }
  }

  private static formatDisplayName(displayName: string): string {
    // Nominatim returns very detailed addresses, let's clean them up
    const parts = displayName.split(",").map((part) => part.trim());

    // Try to extract meaningful location parts (city, state/region, country)
    const cleaned = [];
    let foundCity = false;

    for (const part of parts) {
      // Skip very specific details like house numbers, postal codes
      if (/^\d+$/.test(part) || /^\d{5}(-\d{4})?$/.test(part)) {
        continue;
      }

      // Take the first few meaningful parts
      if (!foundCity && part.length > 1) {
        cleaned.push(part);
        foundCity = true;
      } else if (cleaned.length < 3 && part.length > 1) {
        // Add state/region and country
        cleaned.push(part);
      }

      if (cleaned.length >= 3) break;
    }

    return cleaned.join(", ");
  }

  private static getFallbackSuggestions(query: string): string[] {
    const normalizedQuery = query.toLowerCase();

    // Filter fallback locations that match the query
    const matches = this.fallbackLocations.filter((location) =>
      location.toLowerCase().includes(normalizedQuery)
    );

    // If no matches, provide some generic suggestions
    if (matches.length === 0) {
      return [
        `${query}, USA`,
        `${query}, UK`,
        `${query}, Canada`,
        `${query}, Australia`,
      ].slice(0, 4);
    }

    return matches.slice(0, 6);
  }

  static async validateLocation(location: string): Promise<boolean> {
    // Basic validation - in a real app, you'd call a geocoding API
    return location.length > 2 && location.includes(",");
  }

  static formatLocationForDisplay(location: string): string {
    // Clean up location string for better display
    // Prefer local formatter (no-op) to keep consistent shape
    const local = formatLocalDisplay(location);
    if (local) return local;
    return location
      .split(",")
      .map((part) => part.trim())
      .filter((part) => part.length > 0)
      .join(", ");
  }
}

export default LocationService;
