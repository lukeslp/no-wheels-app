/** Earth-surface helpers for nearby stop / station ranking. */

const EARTH_RADIUS_M = 6_371_000;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Great-circle distance in meters (WGS84 sphere). */
export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

export function formatWalkMeters(meters: number): string {
  if (meters < 80) return 'at your feet';
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m walk`;
  const km = meters / 1000;
  return km < 10 ? `${km.toFixed(1)} km away` : `${Math.round(km)} km away`;
}

export function formatStraightLineMeters(meters: number): string {
  if (meters < 80) return 'under 80 m straight-line';
  if (meters < 1000) {
    return `${Math.round(meters / 10) * 10} m straight-line`;
  }
  const km = meters / 1000;
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km straight-line`;
}

/** Rough bike ride minutes at ~14 km/h urban average. */
export function bikeMinutesForMeters(meters: number): number {
  const hours = meters / 14_000;
  return Math.max(5, Math.round(hours * 60));
}
