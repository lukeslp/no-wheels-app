import { haversineMeters } from '@/lib/geo';

export type KnownLocality = {
  city: string;
  region: string;
  lat: number;
  lon: number;
};

/**
 * Compact launch-region locality index used to verify GTFS stop coordinates.
 * Coordinates are approximate civic centers, not routing destinations.
 */
const LOCALITIES: KnownLocality[] = [
  // Southern California and common one-seat intercity destinations
  { city: 'Santa Barbara', region: 'CA', lat: 34.4208, lon: -119.6982 },
  { city: 'Goleta', region: 'CA', lat: 34.4358, lon: -119.8276 },
  { city: 'Carpinteria', region: 'CA', lat: 34.3989, lon: -119.5185 },
  { city: 'Ventura', region: 'CA', lat: 34.2746, lon: -119.229 },
  { city: 'Oxnard', region: 'CA', lat: 34.1975, lon: -119.1771 },
  { city: 'Camarillo', region: 'CA', lat: 34.2164, lon: -119.0376 },
  { city: 'Moorpark', region: 'CA', lat: 34.2856, lon: -118.882 },
  { city: 'Simi Valley', region: 'CA', lat: 34.2694, lon: -118.7815 },
  { city: 'Thousand Oaks', region: 'CA', lat: 34.1706, lon: -118.8376 },
  { city: 'Santa Clarita', region: 'CA', lat: 34.3917, lon: -118.5426 },
  { city: 'Los Angeles', region: 'CA', lat: 34.0522, lon: -118.2437 },
  { city: 'Burbank', region: 'CA', lat: 34.1808, lon: -118.309 },
  { city: 'Glendale', region: 'CA', lat: 34.1425, lon: -118.2551 },
  { city: 'Pasadena', region: 'CA', lat: 34.1478, lon: -118.1445 },
  { city: 'Long Beach', region: 'CA', lat: 33.7701, lon: -118.1937 },
  { city: 'Anaheim', region: 'CA', lat: 33.8366, lon: -117.9143 },
  { city: 'Riverside', region: 'CA', lat: 33.9806, lon: -117.3755 },
  { city: 'San Bernardino', region: 'CA', lat: 34.1083, lon: -117.2898 },
  { city: 'Oceanside', region: 'CA', lat: 33.1959, lon: -117.3795 },
  { city: 'San Diego', region: 'CA', lat: 32.7157, lon: -117.1611 },
  { city: 'Bakersfield', region: 'CA', lat: 35.3733, lon: -119.0187 },
  { city: 'Barstow', region: 'CA', lat: 34.8958, lon: -117.0173 },
  { city: 'Las Vegas', region: 'NV', lat: 36.1716, lon: -115.1391 },

  // Puget Sound and Cascadia
  { city: 'Seattle', region: 'WA', lat: 47.6062, lon: -122.3321 },
  { city: 'Tacoma', region: 'WA', lat: 47.2529, lon: -122.4443 },
  { city: 'Olympia', region: 'WA', lat: 47.0379, lon: -122.9007 },
  { city: 'Everett', region: 'WA', lat: 47.979, lon: -122.2021 },
  { city: 'Edmonds', region: 'WA', lat: 47.8107, lon: -122.3774 },
  { city: 'Bremerton', region: 'WA', lat: 47.5673, lon: -122.6326 },
  { city: 'Bainbridge Island', region: 'WA', lat: 47.6249, lon: -122.521 },
  { city: 'Bellingham', region: 'WA', lat: 48.7519, lon: -122.4787 },
  { city: 'Portland', region: 'OR', lat: 45.5152, lon: -122.6784 },

  // San Francisco Bay and Northern California
  { city: 'San Francisco', region: 'CA', lat: 37.7749, lon: -122.4194 },
  { city: 'Oakland', region: 'CA', lat: 37.8044, lon: -122.2712 },
  { city: 'Berkeley', region: 'CA', lat: 37.8715, lon: -122.273 },
  { city: 'Richmond', region: 'CA', lat: 37.9358, lon: -122.3477 },
  { city: 'Vallejo', region: 'CA', lat: 38.1041, lon: -122.2566 },
  { city: 'San Mateo', region: 'CA', lat: 37.563, lon: -122.3255 },
  { city: 'Redwood City', region: 'CA', lat: 37.4852, lon: -122.2364 },
  { city: 'Palo Alto', region: 'CA', lat: 37.4419, lon: -122.143 },
  { city: 'Santa Clara', region: 'CA', lat: 37.3541, lon: -121.9552 },
  { city: 'San Jose', region: 'CA', lat: 37.3382, lon: -121.8863 },
  { city: 'Davis', region: 'CA', lat: 38.5449, lon: -121.7405 },
  { city: 'Sacramento', region: 'CA', lat: 38.5816, lon: -121.4944 },
  { city: 'Stockton', region: 'CA', lat: 37.9577, lon: -121.2908 },
  { city: 'Santa Rosa', region: 'CA', lat: 38.4404, lon: -122.7141 },

  // Northeast corridor
  { city: 'New York', region: 'NY', lat: 40.7128, lon: -74.006 },
  { city: 'Newark', region: 'NJ', lat: 40.7357, lon: -74.1724 },
  { city: 'Jersey City', region: 'NJ', lat: 40.7178, lon: -74.0431 },
  { city: 'Stamford', region: 'CT', lat: 41.0534, lon: -73.5387 },
  { city: 'New Haven', region: 'CT', lat: 41.3083, lon: -72.9279 },
  { city: 'Trenton', region: 'NJ', lat: 40.2171, lon: -74.7429 },
  { city: 'Philadelphia', region: 'PA', lat: 39.9526, lon: -75.1652 },
  { city: 'Baltimore', region: 'MD', lat: 39.2904, lon: -76.6122 },
  { city: 'Boston', region: 'MA', lat: 42.3601, lon: -71.0589 },
  { city: 'Albany', region: 'NY', lat: 42.6526, lon: -73.7562 },

  // Chicago region
  { city: 'Chicago', region: 'IL', lat: 41.8781, lon: -87.6298 },
  { city: 'Evanston', region: 'IL', lat: 42.0451, lon: -87.6877 },
  { city: 'Naperville', region: 'IL', lat: 41.7508, lon: -88.1535 },
  { city: 'Joliet', region: 'IL', lat: 41.525, lon: -88.0817 },
  { city: 'Kenosha', region: 'WI', lat: 42.5847, lon: -87.8212 },
  { city: 'Milwaukee', region: 'WI', lat: 43.0389, lon: -87.9065 },
  { city: 'Madison', region: 'WI', lat: 43.0731, lon: -89.4012 },
  { city: 'Rockford', region: 'IL', lat: 42.2711, lon: -89.094 },
  { city: 'South Bend', region: 'IN', lat: 41.6764, lon: -86.252 },

  // Colorado Front Range
  { city: 'Denver', region: 'CO', lat: 39.7392, lon: -104.9903 },
  { city: 'Aurora', region: 'CO', lat: 39.7294, lon: -104.8319 },
  { city: 'Golden', region: 'CO', lat: 39.7555, lon: -105.2211 },
  { city: 'Boulder', region: 'CO', lat: 40.015, lon: -105.2705 },
  { city: 'Fort Collins', region: 'CO', lat: 40.5853, lon: -105.0844 },
  { city: 'Colorado Springs', region: 'CO', lat: 38.8339, lon: -104.8214 },
];

export function nearestKnownLocality(
  coordinates: { lat: number; lon: number } | undefined,
  maxMeters = 22_000,
): KnownLocality | null {
  if (!coordinates) return null;

  let nearest: { locality: KnownLocality; meters: number } | null = null;
  for (const locality of LOCALITIES) {
    const meters = haversineMeters(
      coordinates.lat,
      coordinates.lon,
      locality.lat,
      locality.lon,
    );
    if (!nearest || meters < nearest.meters) nearest = { locality, meters };
  }

  return nearest && nearest.meters <= maxMeters ? nearest.locality : null;
}
