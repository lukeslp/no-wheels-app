import type { City } from '@/data/cities';
import { fantasyLine } from '@/lib/escapeCopy';
import { leaveWindowForDate } from '@/lib/leaveWindow';
import { resolveEscapeDestination } from '@/lib/placeDestination';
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

function departureInstant(dep: TLDeparture): Date | null {
  const iso =
    dep.departure?.estimated_utc ||
    dep.departure?.scheduled_utc ||
    dep.departure?.estimated_local ||
    dep.departure?.scheduled_local;
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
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
  limit = 12,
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

/**
 * Transitland often returns multiple stop records for one onestop_id
 * (different feeds). First record can have empty departures — merge all.
 * Also: feeds ship stale service-window rows first; pull a high limit and
 * keep only future UTC times.
 */
async function departuresForStop(
  onestopId: string,
  nextSeconds = 36 * 3600,
): Promise<{ stopName: string; departures: TLDeparture[] }> {
  const encoded = encodeURIComponent(onestopId);
  const q = new URLSearchParams({
    next: String(nextSeconds),
    // Stale service-window rows sort first; need room to reach real "today"
    limit: '80',
    relative_date: 'TODAY',
  });
  const res = await tlFetch(`/stops/${encoded}/departures?${q}`);
  if (!res.ok) return { stopName: '', departures: [] };
  const json = (await res.json()) as {
    stops?: Array<{ stop_name?: string; departures?: TLDeparture[] }>;
  };

  const now = Date.now();
  const horizonEnd = now + nextSeconds * 1000;
  const merged: TLDeparture[] = [];
  let stopName = '';

  for (const stop of json.stops ?? []) {
    if (!stopName && stop.stop_name) stopName = stop.stop_name;
    for (const dep of stop.departures ?? []) {
      const t = departureInstant(dep);
      if (!t) continue;
      const ms = t.getTime();
      // Keep near-past (running late) through horizon
      if (ms < now - 15 * 60_000) continue;
      if (ms > horizonEnd) continue;
      merged.push(dep);
    }
  }

  merged.sort((a, b) => {
    const ta = departureInstant(a)?.getTime() ?? 0;
    const tb = departureInstant(b)?.getTime() ?? 0;
    return ta - tb;
  });

  return { stopName, departures: merged };
}

export type TransitlandOptions = {
  /** Prefer departures near the user's GPS fix instead of the city station. */
  userCoords?: { lat: number; lon: number } | null;
};

/**
 * Transitland GTFS (and RT when available) — rail, bus, ferry.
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

  // GPS hub first, plus city primary hub for denser station coverage
  const hubs = options.userCoords
    ? [
        {
          lat: options.userCoords.lat,
          lon: options.userCoords.lon,
          radius: 1500,
          label: 'Near you',
        },
        ...city.transitHubs.slice(0, 1),
      ]
    : city.transitHubs.slice(0, 2);

  for (const hub of hubs.slice(0, 2)) {
    let nearby: TLStop[] = [];
    try {
      nearby = await stopsNear(hub.lat, hub.lon, hub.radius, 10);
    } catch {
      continue;
    }

    const ranked = [...nearby].sort((a, b) => {
      const score = (s: TLStop) => {
        const f = s.feed_version?.feed?.onestop_id?.toLowerCase() ?? '';
        let n = 0;
        if (f.includes('amtrak')) n += 5;
        if (f.includes('flix') || f.includes('greyhound')) n += 4;
        if (f.includes('ferry') || f.includes('wsf')) n += 4;
        if (f.includes('metrolink') || f.includes('caltrain')) n += 4;
        if (f.includes('metro') || f.includes('bus')) n += 1;
        return -n;
      };
      return score(a) - score(b);
    });

    // Dedupe onestop ids (same station appears in multiple feeds)
    const seenStops = new Set<string>();
    const topStops: TLStop[] = [];
    for (const s of ranked) {
      if (!s.onestop_id || seenStops.has(s.onestop_id)) continue;
      seenStops.add(s.onestop_id);
      topStops.push(s);
      if (topStops.length >= 5) break;
    }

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
      const stationLabel = stopName || stop.stop_name || hub.label;

      for (const dep of departures) {
        const route = dep.trip?.route;
        const mode = modeFromRouteType(route?.route_type);
        if (!mode) continue;

        const depart = departureInstant(dep);
        if (!depart) continue;

        const leaveWindow = leaveWindowForDate(depart, now);
        if (!leaveWindow) continue;

        const longName = route?.route_long_name;
        const headsign = dep.trip?.trip_headsign ?? undefined;
        // Cities/landmarks only — drop "Metro J Line 910/950" style products
        const destCity = resolveEscapeDestination({
          headsign,
          routeLongName: longName,
          routeShortName: route?.route_short_name,
          originCity: city.origin.city,
        });
        if (!destCity) continue;

        const agency =
          route?.agency?.agency_name ||
          route?.route_short_name ||
          'Transit operator';
        const key = `${stop.onestop_id}|${depart.toISOString()}|${destCity}|${mode}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const durationGuess =
          mode === 'ferry' ? 45 : mode === 'train' ? 120 : 180;
        const arrive = new Date(depart.getTime() + durationGuess * 60_000);
        const delayed =
          typeof dep.departure?.delay === 'number' && dep.departure.delay > 600;
        const liveish = Boolean(
          dep.departure?.estimated_utc || dep.departure?.estimated_local,
        );

        // Route product stays in the subline, never the fantasy place shout
        const routeLabel = [route?.route_short_name, longName]
          .filter(Boolean)
          .filter((x, i, a) => a.indexOf(x) === i)
          .join(' · ');

        const draft: Escape = {
          id: `live-tl-${key}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
          mode,
          origin: city.origin,
          destination: {
            city: destCity,
            stationOrTerminal: stationLabel,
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
          headline: '',
          subline: [routeLabel, stationLabel].filter(Boolean).join(' · '),
          notes:
            'Live schedule from Transitland (GTFS). Place names from headsigns or intercity route titles — line IDs are not destinations. Not a ticket.',
          source: 'live',
        };
        draft.headline = fantasyLine(draft);
        escapes.push(draft);
      }
    }
  }

  return escapes
    .sort(
      (a, b) =>
        new Date(a.departsAt).getTime() - new Date(b.departsAt).getTime(),
    )
    .slice(0, 20);
}
