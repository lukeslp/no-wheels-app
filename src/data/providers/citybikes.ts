import type { City } from '@/data/cities';
import {
  bikeMinutesForMeters,
  formatWalkMeters,
  haversineMeters,
} from '@/lib/geo';
import { fantasyLine } from '@/lib/escapeCopy';
import type { Escape } from '@/types/escape';

const BASE = 'https://api.citybik.es/v2';

/** Only surface docks / free-float within this of the user (or city center). */
const REACH_METERS = 1800;
/** How far a network hub may sit from the city center and still count. */
const NETWORK_MATCH_METERS = 55_000;
const NETWORKS_CACHE_MS = 30 * 60_000;

type NetworkSummary = {
  id: string;
  name: string;
  href?: string;
  company?: string | string[];
  location: {
    city?: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
};

type Station = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  free_bikes?: number | null;
  empty_slots?: number | null;
  extra?: {
    rental_uris?: { android?: string; ios?: string; web?: string };
    ebikes?: number;
    has_ebikes?: boolean;
    renting?: boolean | number;
    uid?: string;
  };
};

type FreeFloatVehicle = {
  id: string;
  latitude: number;
  longitude: number;
  kind?: string;
  extra?: { online?: boolean; uid?: string };
};

type NetworkDetail = {
  id: string;
  name: string;
  company?: string | string[];
  location?: NetworkSummary['location'];
  stations?: Station[];
  vehicles?: FreeFloatVehicle[];
};

type NetworksCache = {
  at: number;
  networks: NetworkSummary[];
};

let networksCache: NetworksCache | null = null;

function companyLabel(company: string | string[] | undefined): string {
  if (!company) return 'Bikeshare';
  if (Array.isArray(company)) return company[0] || 'Bikeshare';
  return company;
}

function operatorUrl(station: Station): string | undefined {
  const uris = station.extra?.rental_uris;
  if (!uris) return undefined;
  return uris.ios || uris.android || uris.web;
}

async function fetchNetworks(): Promise<NetworkSummary[]> {
  const now = Date.now();
  if (networksCache && now - networksCache.at < NETWORKS_CACHE_MS) {
    return networksCache.networks;
  }

  const res = await fetch(
    `${BASE}/networks?fields=id,name,href,company,location`,
  );
  if (!res.ok) throw new Error(`CityBikes networks ${res.status}`);
  const json = (await res.json()) as { networks?: NetworkSummary[] };
  const networks = (json.networks ?? []).filter(
    (n) =>
      n?.id &&
      typeof n.location?.latitude === 'number' &&
      typeof n.location?.longitude === 'number',
  );
  networksCache = { at: now, networks };
  return networks;
}

async function fetchNetwork(id: string): Promise<NetworkDetail | null> {
  const res = await fetch(`${BASE}/networks/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  const json = (await res.json()) as { network?: NetworkDetail };
  return json.network ?? null;
}

function nearestNetworks(
  networks: NetworkSummary[],
  lat: number,
  lon: number,
  /** Pull extras — dockless brands often publish empty hub-only rows. */
  limit = 5,
): NetworkSummary[] {
  return networks
    .map((n) => ({
      n,
      d: haversineMeters(lat, lon, n.location.latitude, n.location.longitude),
    }))
    .filter((x) => x.d <= NETWORK_MATCH_METERS)
    .sort((a, b) => a.d - b.d)
    .slice(0, limit)
    .map((x) => x.n);
}

function stationEscape(
  city: City,
  network: NetworkSummary,
  station: Station,
  free: number,
  walkM: number,
  now: Date,
): Escape {
  const agency = companyLabel(network.company);
  const destLabel = station.name || network.name;
  // Casual loop from this dock — not a ticketed itinerary
  const rideMin = Math.max(25, Math.min(90, bikeMinutesForMeters(walkM) + 35));
  const arrive = new Date(now.getTime() + rideMin * 60_000);
  const eBikes = station.extra?.ebikes;
  const availabilityNote =
    typeof eBikes === 'number' && eBikes > 0
      ? `${free} available · ${eBikes} e-bike${eBikes === 1 ? '' : 's'}`
      : `${free} available`;

  const draft: Escape = {
    id: `live-cb-st-${network.id}-${station.id}`
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 120),
    mode: 'bike',
    origin: city.origin,
    destination: {
      city: destLabel,
      region: network.location.city || city.label,
      stationOrTerminal: network.name,
    },
    departsAt: now.toISOString(),
    arrivesAt: arrive.toISOString(),
    durationMinutes: rideMin,
    leaveWindow: 'now',
    returnHint: 'one-way',
    truthLabels: ['Live', 'Check operator'],
    operator: {
      name: agency === 'Bikeshare' ? network.name : agency,
      url: operatorUrl(station),
    },
    headline: '',
    subline: [availabilityNote, formatWalkMeters(walkM), network.name]
      .filter(Boolean)
      .join(' · '),
    notes:
      'Live shared bikes via CityBikes (pyBikes / GBFS). Availability changes by the minute. Not a reservation.',
    source: 'live',
  };
  draft.headline = fantasyLine(draft);
  return draft;
}

function vehicleEscape(
  city: City,
  network: NetworkSummary,
  vehicle: FreeFloatVehicle,
  walkM: number,
  now: Date,
): Escape {
  const kind = (vehicle.kind || 'bike').toLowerCase();
  const isScooter = kind.includes('scooter');
  const kindLabel = isScooter ? 'scooter' : kind.includes('ebike') ? 'e-bike' : 'bike';
  const agency = companyLabel(network.company);
  const destLabel = network.location.city || network.name;
  const rideMin = 40;
  const arrive = new Date(now.getTime() + rideMin * 60_000);

  const draft: Escape = {
    id: `live-cb-vh-${network.id}-${vehicle.id}`
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 120),
    mode: 'bike',
    origin: city.origin,
    destination: {
      city: destLabel,
      region: city.label,
      stationOrTerminal: `Free-float ${kindLabel}`,
    },
    departsAt: now.toISOString(),
    arrivesAt: arrive.toISOString(),
    durationMinutes: rideMin,
    leaveWindow: 'now',
    returnHint: 'one-way',
    truthLabels: ['Live', 'Check operator'],
    operator: {
      name: agency === 'Bikeshare' ? network.name : agency,
    },
    headline: '',
    subline: [
      `1 ${kindLabel} available`,
      formatWalkMeters(walkM),
      network.name,
    ].join(' · '),
    notes:
      'Live free-float vehicle via CityBikes (pyBikes / GBFS). Unlock in the operator app. Not a reservation.',
    source: 'live',
  };
  draft.headline = fantasyLine(draft);
  return draft;
}

export type CityBikesOptions = {
  userCoords?: { lat: number; lon: number } | null;
};

/**
 * CityBikes API — free aggregate over GBFS / proprietary bikeshare feeds.
 * No API key. Attribution required: CityBikes / pyBikes.
 * Docs: https://api.citybik.es/v2/
 */
export async function fetchCityBikesEscapes(
  city: City,
  options: CityBikesOptions = {},
): Promise<Escape[]> {
  const lat = options.userCoords?.lat ?? city.center.lat;
  const lon = options.userCoords?.lon ?? city.center.lon;
  const now = new Date();

  let networks: NetworkSummary[];
  try {
    networks = await fetchNetworks();
  } catch {
    return [];
  }

  const nearby = nearestNetworks(networks, lat, lon, 5);
  if (nearby.length === 0) return [];

  const details = await Promise.all(
    nearby.map(async (n) => {
      try {
        return { summary: n, detail: await fetchNetwork(n.id) };
      } catch {
        return { summary: n, detail: null as NetworkDetail | null };
      }
    }),
  );
  // Drop empty shells (common for some dockless brands on CityBikes)
  const liveDetails = details.filter(({ detail }) => {
    if (!detail) return false;
    const stations = detail.stations?.length ?? 0;
    const vehicles = detail.vehicles?.length ?? 0;
    return stations + vehicles > 0;
  });
  if (liveDetails.length === 0) return [];

  const stationCandidates: Array<{
    network: NetworkSummary;
    station: Station;
    free: number;
    walkM: number;
  }> = [];
  const vehicleCandidates: Array<{
    network: NetworkSummary;
    vehicle: FreeFloatVehicle;
    walkM: number;
  }> = [];

  for (const { summary, detail } of liveDetails) {
    if (!detail) continue;

    for (const station of detail.stations ?? []) {
      const free = station.free_bikes ?? 0;
      if (
        free <= 0 ||
        station.extra?.renting === 0 ||
        station.extra?.renting === false
      ) {
        continue;
      }
      if (
        typeof station.latitude !== 'number' ||
        typeof station.longitude !== 'number'
      ) {
        continue;
      }
      const walkM = haversineMeters(
        lat,
        lon,
        station.latitude,
        station.longitude,
      );
      if (walkM > REACH_METERS) continue;
      stationCandidates.push({ network: summary, station, free, walkM });
    }

    for (const vehicle of detail.vehicles ?? []) {
      if (vehicle.extra?.online === false) continue;
      if ((vehicle.kind ?? '').toLowerCase().includes('scooter')) continue;
      if (
        typeof vehicle.latitude !== 'number' ||
        typeof vehicle.longitude !== 'number'
      ) {
        continue;
      }
      const walkM = haversineMeters(
        lat,
        lon,
        vehicle.latitude,
        vehicle.longitude,
      );
      if (walkM > REACH_METERS) continue;
      vehicleCandidates.push({ network: summary, vehicle, walkM });
    }
  }

  stationCandidates.sort((a, b) => {
    // Prefer closer, then more free bikes
    const d = a.walkM - b.walkM;
    if (Math.abs(d) > 80) return d;
    return b.free - a.free;
  });

  vehicleCandidates.sort((a, b) => a.walkM - b.walkM);

  const escapes: Escape[] = [];
  const seen = new Set<string>();

  for (const c of stationCandidates.slice(0, 5)) {
    const e = stationEscape(
      city,
      c.network,
      c.station,
      c.free,
      c.walkM,
      now,
    );
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    escapes.push(e);
  }

  // Cap free-float so docks stay primary
  for (const c of vehicleCandidates.slice(0, 2)) {
    const e = vehicleEscape(city, c.network, c.vehicle, c.walkM, now);
    if (seen.has(e.id)) continue;
    seen.add(e.id);
    escapes.push(e);
  }

  return escapes.slice(0, 6);
}
