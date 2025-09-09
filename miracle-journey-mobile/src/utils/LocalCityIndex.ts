// Lightweight local city search index.
// Uses a small sample dataset by default. You can replace it with generated chunked JSON files.

import cities from "../data/cities-sample.json";

export interface CityRecord {
  name: string;
  country: string; // ISO or full name
  admin1?: string; // state/region
  lat?: number;
  lon?: number;
}

function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();
}

function formatDisplay(rec: CityRecord): string {
  const parts = [rec.name];
  if (rec.admin1) parts.push(rec.admin1);
  parts.push(rec.country);
  return parts.filter(Boolean).join(", ");
}

/**
 * Search local city dataset with simple scoring:
 * - Prefix matches rank first
 * - Then substring matches
 * - De-duplicate and limit
 */
export function searchLocalCities(query: string, limit = 10): string[] {
  const q = normalize(query);
  if (q.length < 2) return [];

  const prefix: CityRecord[] = [];
  const contains: CityRecord[] = [];

  for (const rec of cities as CityRecord[]) {
    const nameN = normalize(rec.name);
    const adminN = rec.admin1 ? normalize(rec.admin1) : "";
    const countryN = normalize(rec.country);
    const target = `${nameN}, ${adminN}, ${countryN}`;

    if (nameN.startsWith(q)) {
      prefix.push(rec);
    } else if (
      nameN.includes(q) ||
      adminN.startsWith(q) ||
      countryN.startsWith(q) ||
      target.includes(q)
    ) {
      contains.push(rec);
    }
    if (prefix.length >= limit) break;
  }

  const results = [...prefix, ...contains].slice(0, limit).map(formatDisplay);

  // Ensure uniqueness
  return Array.from(new Set(results));
}

export function formatLocalDisplay(location: string) {
  // pass-through for consistency with LocationService API
  return location;
}

// Async variant that uses the same local search for now
// When you generate chunk files, you can import them statically at the top
export async function searchLocalCitiesAsync(
  query: string,
  limit = 10
): Promise<string[]> {
  // For now, just use the sample dataset
  // TODO: When you generate chunks, replace this with static imports
  return searchLocalCities(query, limit);
}
