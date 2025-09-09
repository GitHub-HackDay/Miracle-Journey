// Central configuration for location suggestions
// Uses Expo public env variables to allow easy overrides at build/runtime

export type LocationMode = "offline" | "hybrid" | "online";

function getEnv(name: string): string | undefined {
  // Expo exposes EXPO_PUBLIC_* as process.env variables in app code
  if (typeof process !== "undefined" && process.env) {
    return (process.env as any)[name];
  }
  return undefined;
}

// Detect if we're running in a web browser (which has CORS restrictions)
function isWebBrowser(): boolean {
  return (
    typeof window !== "undefined" && typeof window.document !== "undefined"
  );
}

// Default to offline mode in web browsers to avoid CORS issues
const defaultMode = isWebBrowser() ? "offline" : "hybrid";
const mode = (
  getEnv("EXPO_PUBLIC_LOCATION_MODE") || defaultMode
).toLowerCase() as LocationMode;

// Comma-separated list of ISO country codes, e.g., "us,ca,in"
const rawCountries = getEnv("EXPO_PUBLIC_LOCATION_COUNTRIES");
const countryCodes = rawCountries
  ? rawCountries
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  : undefined;

const cacheTTLms = Number(
  getEnv("EXPO_PUBLIC_LOCATION_CACHE_TTL_MS") || 5 * 60 * 1000
);

export const LocationConfig = {
  mode: (mode === "offline" || mode === "online"
    ? mode
    : "hybrid") as LocationMode,
  countryCodes, // used for Nominatim only (local dataset may be unnormalized)
  cacheTTLms,
};

export type LocationConfigType = typeof LocationConfig;
