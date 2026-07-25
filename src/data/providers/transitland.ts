import type { City } from '@/data/cities';
import { leaveWindowForDate } from '@/lib/leaveWindow';
import type { Escape, Mode } from '@/types/escape';

const BASE = 'https://transit.land/api/v2/rest';

type TLStop = {
  onestop_id?: string;
  stop_name?: string;
  stop_id?: string;
  feed_version?: { feed?: { onestop_id?: string } };
};

type TLDeparture = {
  departure?: {
    scheduled_local?: string;
    scheduled_utc?: string;
    estimated_local?: string;
    estimated_utc?: string;
    delay?: number | null;
  };
  departure_time?: string;
  schedule_relationship?: string;
  trip?: {
    trip_headsign?: string | null;
    trip_id?: string;
    route?: {
      route_type?: number;
      route_short_name?: string;
      route_long_name?: string;
      route_url?: string | null;
      agency?: { agency_name?: string };
    };
  };
};

function apiKey(): string | undefined {
  return process.env.EXPO_PUBLIC_TRANSITLAND_API_KEY;
}

export function hasTransitlandKey(): boolean {
  return Boolean(apiKey());
}

/** GTFS route_type → our Mode (see GTFS spec). */
function modeFromRouteType(routeType: number | undefined): Mode | null {
  switch (routeType) {
    case 0: // tram
    case 1: // subway
    case 2: // rail
      return 'train';
    case 3: // bus
    case 11: // trolleybus
      return 'bus';
    case 4: // ferry
      return 'ferry';
    default:
      return null;
  }
}

/**
 * Guess the far end of a route like "Los Angeles - Las Vegas" relative to city.
 */
function destinationFromRoute(
  longName: string | undefined,
  originCity: string,
): string {
  if (!longName) return 'Somewhere out of town';
  const parts = longName
    .split(/\s*[-–—]\s*/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return longName;
  const originLower = originCity.toLowerCase();
  const notHere = parts.filter(
    (p) => !p.toLowerCase().includes(originLower.split(' ')[0] ?? ''),
  );
  if (notHere.length) return notHere[notHere.length - 1]!;
  return parts[parts.length - 1]!;
}

async function tlFetch(path: string): Promise<Response> {
  const key = apiKey();
  if (!key) throw new Error('missing Transitland key');
  return fetch(`${BASE}${path}`, {
    headers: { apikey: key, Accept: 'application/json' },
  });
}

async function stopsNear(
  lat: number,
  lon: number,
  radius: number,
  limit = 8,
): Promise<TLStop[]> {
  const q = new URLSearchParams({
    lat: String(lat),
    lon: String(lon),
    radius: String(radius),
    limit: String(limit),
  });
  const res = await tlFetch(`/stops?${q}`);
  if (!res.ok) return [];
  const json = (await res.json()) as { stops?: TLStop[] };
  return json.stops ?? [];
}

async function departuresForStop(
  onestopId: string,
  /** Default: through tomorrow (~36h). */
  nextSeconds = 36 * 3600,
): Promise<{ stopName: string; departures: TLDeparture[] }> {
  const encoded = encodeURIComponent(onestopId);
  const q = new URLSearchParams({
    next: String(nextSeconds),
    limit: '12',
  });
  const res = await tlFetch(`/stops/${encoded}/departures?${q}`);
  if (!res.ok) return { stopName: '', departures: [] };
  const json = (await res.json()) as {
    stops?: Array<{ stop_name?: string; departures?: TLDeparture[] }>;
  };
  const stop = json.stops?.[0];
  return {
    stopName: stop?.stop_name ?? '',
    departures: stop?.departures ?? [],
  };
}

export type TransitlandOptions = {
  /** Prefer departures near the user's GPS fix instead of the city station. */
  userCoords?: { lat: number; lon: number } | null;
};

/**
 * Transitland GTFS (and RT when available) — rail, bus, ferry.
 * Free developer key; cache-friendly if you later put a tiny backend in front.
 * https://www.transit.land/documentation/rest-api/
 */
export async function fetchTransitlandEscapes(
  city: City,
  options: TransitlandOptions = {},
): Promise<Escape[]> {
  if (!hasTransitlandKey()) return [];

  const now = Date.now();
  const escapes: Escape[] = [];
  const seen = new Set<string>();

  // GPS first, else primary city hub — 1 hub, 3 stops, parallel departures
  const hubs = options.userCoords
    ? [
        {
          lat: options.userCoords.lat,
          lon: options.userCoords.lon,
          radius: 1200,
          label: 'Near you',
        },
        ...city.transitHubs.slice(0, 1),
      ].slice(0, 1)
    : city.transitHubs.slice(0, 1);

  for (const hub of hubs) {
    let nearby: TLStop[] = [];
    try {
      nearby = await stopsNear(hub.lat, hub.lon, hub.radius, 5);
    } catch {
      continue;
    }

    // Prefer intercity-ish feed names; still allow local if that's all we get
    const ranked = [...nearby].sort((a, b) => {
      const score = (s: TLStop) => {
        const f = s.feed_version?.feed?.onestop_id?.toLowerCase() ?? '';
        let n = 0;
        if (f.includes('amtrak')) n += 5;
        if (f.includes('flix') || f.includes('greyhound')) n += 4;
        if (f.includes('ferry') || f.includes('wsf')) n += 4;
        if (f.includes('metro') || f.includes('bus')) n += 1;
        return -n;
      };
      return score(a) - score(b);
    });

    const topStops = ranked.filter((s) => s.onestop_id).slice(0, 3);
    const depBundles = await Promise.all(
      topStops.map(async (stop) => {
        try {
          const bundle = await departuresForStop(stop.onestop_id!);
          return { stop, ...bundle };
        } catch {
          return { stop, stopName: '', departures: [] as TLDeparture[] };
        }
      }),
    );

    for (const { stop, stopName, departures } of depBundles) {
      const depBundle = { stopName: stopName || stop.stop_name || '', departures };

      for (const dep of depBundle.departures) {
        const route = dep.trip?.route;
        const mode = modeFromRouteType(route?.route_type);
        if (!mode) continue;

        const departIso =
          dep.departure?.estimated_utc ||
          dep.departure?.scheduled_utc ||
          dep.departure?.estimated_local ||
          dep.departure?.scheduled_local;
        if (!departIso) continue;
        const depart = new Date(departIso);
        if (Number.isNaN(depart.getTime())) continue;

        const leaveWindow = leaveWindowForDate(depart, now);
        if (!leaveWindow) continue;

        const longName = route?.route_long_name;
        const destCity = destinationFromRoute(longName, city.origin.city);
        // Skip pure local loops that resolve back to origin only
        if (
          destCity.toLowerCase().includes(city.origin.city.toLowerCase()) &&
          !longName?.includes('-')
        ) {
          continue;
        }

        const agency =
          route?.agency?.agency_name ||
          route?.route_short_name ||
          'Transit operator';
        const key = `${stop.onestop_id}|${depart.toISOString()}|${destCity}|${mode}`;
        if (seen.has(key)) continue;
        seen.add(key);

        // Duration unknown without trip stop list — rough by mode
        const durationGuess =
          mode === 'ferry' ? 45 : mode === 'train' ? 120 : 180;
        const arrive = new Date(depart.getTime() + durationGuess * 60_000);
        const delayed =
          typeof dep.departure?.delay === 'number' && dep.departure.delay > 600;
        const liveish = Boolean(
          dep.departure?.estimated_utc || dep.departure?.estimated_local,
        );

        escapes.push({
          id: `live-tl-${key}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
          mode,
          origin: city.origin,
          destination: {
            city: destCity,
            stationOrTerminal: depBundle.stopName || stop.stop_name,
          },
          departsAt: depart.toISOString(),
          arrivesAt: arrive.toISOString(),
          durationMinutes: durationGuess,
          leaveWindow,
          returnHint: 'one-way',
          truthLabels: [
            liveish ? 'Live' : 'Scheduled',
            ...(delayed ? (['Delayed'] as const) : []),
            'Seats unknown',
            'Check operator',
          ],
          operator: {
            name: agency,
            url: route?.route_url || undefined,
          },
          headline:
            mode === 'ferry'
              ? `Water escape to ${destCity}`
              : mode === 'train'
                ? `Rail toward ${destCity}`
                : `Bus toward ${destCity}`,
          subline: [
            route?.route_short_name || route?.route_long_name,
            stop.stop_name || hub.label,
          ]
            .filter(Boolean)
            .join(' · '),
          notes:
            'Live schedule from Transitland (GTFS). Destination inferred from route name when headsigns are missing. Not a ticket.',
          source: 'live',
        });
      }
    }
  }

  return escapes
    .sort(
      (a, b) =>
        new Date(a.departsAt).getTime() - new Date(b.departsAt).getTime(),
    )
    .slice(0, 10);
}
