import type { Origin } from '@/types/escape';

export type TransitHub = {
  lat: number;
  lon: number;
  /** Search radius in meters */
  radius: number;
  label: string;
};

export type City = {
  id: string;
  label: string;
  shortLabel: string;
  origin: Origin;
  /** Rough city center for nearest-city matching */
  center: { lat: number; lon: number };
  /** Primary airport ICAO for OpenSky / live flight lookups */
  airports: { icao: string; iata: string; name: string }[];
  /** GTFS hubs for Transitland stop + departure queries */
  transitHubs: TransitHub[];
};

export const CITIES: City[] = [
  {
    id: 'lax',
    label: 'Los Angeles',
    shortLabel: 'LA',
    origin: {
      city: 'Los Angeles',
      code: 'LAX',
      icao: 'KLAX',
      timezone: 'America/Los_Angeles',
    },
    center: { lat: 34.0522, lon: -118.2437 },
    airports: [
      { icao: 'KLAX', iata: 'LAX', name: 'Los Angeles Intl' },
      { icao: 'KBUR', iata: 'BUR', name: 'Hollywood Burbank' },
      { icao: 'KSNA', iata: 'SNA', name: 'John Wayne' },
    ],
    transitHubs: [
      { lat: 34.0561, lon: -118.2342, radius: 900, label: 'Union Station' },
      { lat: 33.7436, lon: -118.277, radius: 800, label: 'San Pedro / Catalina' },
      { lat: 33.9425, lon: -118.408, radius: 1200, label: 'LAX area transit' },
    ],
  },
  {
    id: 'sea',
    label: 'Seattle',
    shortLabel: 'SEA',
    origin: {
      city: 'Seattle',
      code: 'SEA',
      icao: 'KSEA',
      timezone: 'America/Los_Angeles',
    },
    center: { lat: 47.6062, lon: -122.3321 },
    airports: [{ icao: 'KSEA', iata: 'SEA', name: 'Seattle-Tacoma' }],
    transitHubs: [
      { lat: 47.5985, lon: -122.328, radius: 700, label: 'King Street Station' },
      { lat: 47.6025, lon: -122.338, radius: 600, label: 'Colman Dock' },
    ],
  },
  {
    id: 'sfo',
    label: 'San Francisco Bay',
    shortLabel: 'SF',
    origin: {
      city: 'San Francisco',
      code: 'SFO',
      icao: 'KSFO',
      timezone: 'America/Los_Angeles',
    },
    center: { lat: 37.7749, lon: -122.4194 },
    airports: [
      { icao: 'KSFO', iata: 'SFO', name: 'San Francisco Intl' },
      { icao: 'KOAK', iata: 'OAK', name: 'Oakland' },
    ],
    transitHubs: [
      { lat: 37.7955, lon: -122.3937, radius: 700, label: 'Ferry Building' },
      { lat: 37.7897, lon: -122.396, radius: 600, label: 'Salesforce Transit' },
      { lat: 37.752, lon: -122.198, radius: 700, label: 'Oakland Jack London' },
    ],
  },
  {
    id: 'nyc',
    label: 'New York',
    shortLabel: 'NYC',
    origin: {
      city: 'New York',
      code: 'JFK',
      icao: 'KJFK',
      timezone: 'America/New_York',
    },
    center: { lat: 40.7128, lon: -74.006 },
    airports: [
      { icao: 'KJFK', iata: 'JFK', name: 'John F. Kennedy' },
      { icao: 'KLGA', iata: 'LGA', name: 'LaGuardia' },
      { icao: 'KEWR', iata: 'EWR', name: 'Newark' },
    ],
    transitHubs: [
      { lat: 40.7506, lon: -73.9935, radius: 700, label: 'Penn / Moynihan' },
      { lat: 40.7527, lon: -73.9772, radius: 600, label: 'Grand Central' },
      { lat: 40.7115, lon: -74.0125, radius: 600, label: 'World Trade PATH' },
    ],
  },
  {
    id: 'chi',
    label: 'Chicago',
    shortLabel: 'CHI',
    origin: {
      city: 'Chicago',
      code: 'ORD',
      icao: 'KORD',
      timezone: 'America/Chicago',
    },
    center: { lat: 41.8781, lon: -87.6298 },
    airports: [
      { icao: 'KORD', iata: 'ORD', name: 'O’Hare' },
      { icao: 'KMDW', iata: 'MDW', name: 'Midway' },
    ],
    transitHubs: [
      { lat: 41.8786, lon: -87.6403, radius: 700, label: 'Union Station' },
      { lat: 41.8789, lon: -87.636, radius: 500, label: 'Ogilvie / bus' },
    ],
  },
  {
    id: 'den',
    label: 'Denver',
    shortLabel: 'DEN',
    origin: {
      city: 'Denver',
      code: 'DEN',
      icao: 'KDEN',
      timezone: 'America/Denver',
    },
    center: { lat: 39.7392, lon: -104.9903 },
    airports: [{ icao: 'KDEN', iata: 'DEN', name: 'Denver Intl' }],
    transitHubs: [
      { lat: 39.753, lon: -105.0, radius: 800, label: 'Union Station' },
    ],
  },
];

export const DEFAULT_CITY_ID = 'lax';

export function getCity(id: string | undefined): City {
  return CITIES.find((c) => c.id === id) ?? CITIES.find((c) => c.id === DEFAULT_CITY_ID)!;
}

export function parseCityId(value: unknown): string {
  if (typeof value === 'string' && CITIES.some((c) => c.id === value)) {
    return value;
  }
  return DEFAULT_CITY_ID;
}

/** Haversine distance in kilometers. */
export function distanceKm(
  a: { lat: number; lon: number },
  b: { lat: number; lon: number },
): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/**
 * Pick the closest catalog city. Returns null if farther than maxKm
 * (user is outside our launch markets).
 */
export function nearestCity(
  lat: number,
  lon: number,
  maxKm = 200,
): { city: City; distanceKm: number } | null {
  let best: { city: City; distanceKm: number } | null = null;
  for (const city of CITIES) {
    const d = distanceKm({ lat, lon }, city.center);
    if (!best || d < best.distanceKm) {
      best = { city, distanceKm: d };
    }
  }
  if (!best || best.distanceKm > maxKm) return null;
  return best;
}
