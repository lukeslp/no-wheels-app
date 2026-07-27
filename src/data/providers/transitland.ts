import type { City } from '@/data/cities';
import { buildDirectDestinations, type TransitStopTime } from '@/data/transitItinerary';
import { formatStraightLineMeters, haversineMeters } from '@/lib/geo';
import {
  LEAVE_HORIZON_MINUTES,
  leaveWindowForDate,
} from '@/lib/leaveWindow';
import type { Escape, Mode } from '@/types/escape';
import type { LeaveBy } from '@/types/escape';

const BASE = 'https://transit.land/api/v2/rest';

type TLStop = {
  id?: number;
  onestop_id?: string;
  stop_name?: string;
  stop_id?: string;
  geometry?: { coordinates?: [number, number] };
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
  pickup_type?: number | null;
  schedule_relationship?: string;
  service_date?: string;
  stop_sequence?: number;
  trip?: {
    id?: number;
    schedule_relationship?: string;
    trip_headsign?: string | null;
    trip_id?: string;
    route?: {
      id?: number;
      onestop_id?: string;
      route_type?: number;
      route_short_name?: string;
      route_long_name?: string;
      route_url?: string | null;
      agency?: { agency_name?: string };
    };
  };
};

type TLTrip = {
  id?: number;
  stop_times?: TransitStopTime[];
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

async function tlFetch(path: string, timeoutMs = 6_000): Promise<Response> {
  const key = apiKey();
  if (!key) throw new Error('missing Transitland key');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${BASE}${path}`, {
      headers: { apikey: key, Accept: 'application/json' },
      signal: controller.signal,
    });
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`Transitland request timed out after ${timeoutMs}ms`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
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
  const res = await tlFetch(`/stops?${q}`, 10_000);
  if (!res.ok) throw new Error(`Transitland stops returned ${res.status}`);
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
    use_service_window: 'false',
  });
  const res = await tlFetch(`/stops/${encoded}/departures?${q}`);
  if (!res.ok) {
    throw new Error(`Transitland departures returned ${res.status}`);
  }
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

async function tripDetails(routeId: number, tripId: number): Promise<TLTrip | null> {
  const res = await tlFetch(`/routes/${routeId}/trips/${tripId}`);
  if (!res.ok) throw new Error(`Transitland trip returned ${res.status}`);
  const json = (await res.json()) as { trips?: TLTrip[] };
  return json.trips?.[0] ?? null;
}

function scheduledDepartureInstant(dep: TLDeparture): Date | null {
  const iso = dep.departure?.scheduled_utc || dep.departure?.scheduled_local;
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date;
}

function projectedDelaySeconds(dep: TLDeparture): number {
  if (typeof dep.departure?.delay === 'number') {
    return Math.max(0, dep.departure.delay);
  }
  const scheduled = scheduledDepartureInstant(dep)?.getTime();
  const estimatedIso = dep.departure?.estimated_utc || dep.departure?.estimated_local;
  const estimated = estimatedIso ? new Date(estimatedIso).getTime() : NaN;
  if (scheduled == null || !Number.isFinite(estimated)) return 0;
  return Math.max(0, Math.round((estimated - scheduled) / 1000));
}

function isCanceled(dep: TLDeparture): boolean {
  const relationship = `${dep.schedule_relationship ?? ''} ${dep.trip?.schedule_relationship ?? ''}`;
  return /CANCELED|CANCELLED|DELETED|SKIPPED/i.test(relationship);
}

export type TransitlandOptions = {
  /** Use only stops near the GPS fix when present. */
  userCoords?: { lat: number; lon: number } | null;
  leaveBy?: LeaveBy;
  maxTrips?: number;
  onPartial?: (message: string) => void;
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
  const nextSeconds = LEAVE_HORIZON_MINUTES[options.leaveBy ?? 'tomorrow'] * 60;
  const maxTrips = options.maxTrips ?? 8;

  // A GPS search must not silently mix in a distant catalog-city hub.
  const hubs = options.userCoords
    ? [
        {
          lat: options.userCoords.lat,
          lon: options.userCoords.lon,
          radius: 3500,
          label: 'Near you',
        },
      ]
    : city.transitHubs.slice(0, 1);

  type Candidate = {
    dep: TLDeparture;
    mode: Mode;
    stationLabel: string;
    boardingStop: TLStop;
    accessMeters?: number;
    accessMinutes?: number;
  };
  const candidateByTrip = new Map<string, Candidate>();

  for (const hub of hubs) {
    let nearby: TLStop[] = [];
    try {
      nearby = await stopsNear(hub.lat, hub.lon, hub.radius, 25);
    } catch (error) {
      options.onPartial?.(
        error instanceof Error ? error.message : 'Transitland stop search failed',
      );
      continue;
    }

    const ranked = [...nearby].sort((a, b) => {
      const priority = (s: TLStop) => {
        const f = s.feed_version?.feed?.onestop_id?.toLowerCase() ?? '';
        let n = 0;
        if (f.includes('amtrak')) n += 5;
        if (f.includes('flix') || f.includes('greyhound')) n += 4;
        if (f.includes('ferry') || f.includes('wsf')) n += 4;
        if (f.includes('metrolink') || f.includes('caltrain')) n += 4;
        if (f.includes('metro') || f.includes('bus')) n += 1;
        return n;
      };
      const priorityDiff = priority(b) - priority(a);
      if (priorityDiff !== 0) return priorityDiff;
      const distance = (stop: TLStop) => {
        const coordinates = stop.geometry?.coordinates;
        return coordinates
          ? haversineMeters(hub.lat, hub.lon, coordinates[1], coordinates[0])
          : Number.POSITIVE_INFINITY;
      };
      return distance(a) - distance(b);
    });

    // Dedupe onestop ids (same station appears in multiple feeds)
    const seenStops = new Set<string>();
    const topStops: TLStop[] = [];
    for (const s of ranked) {
      if (!s.onestop_id || seenStops.has(s.onestop_id)) continue;
      seenStops.add(s.onestop_id);
      topStops.push(s);
      if (topStops.length >= 8) break;
    }

    const depBundles = await Promise.all(
      topStops.map(async (stop) => {
        try {
          const bundle = await departuresForStop(stop.onestop_id!, nextSeconds);
          return { stop, ...bundle };
        } catch (error) {
          options.onPartial?.(
            error instanceof Error
              ? error.message
              : 'Transitland departures failed',
          );
          return { stop, stopName: '', departures: [] as TLDeparture[] };
        }
      }),
    );

    for (const { stop, stopName, departures } of depBundles) {
      const stationLabel = stopName || stop.stop_name || hub.label;

      for (const dep of departures) {
        if (isCanceled(dep) || dep.pickup_type === 1) continue;
        const route = dep.trip?.route;
        const mode = modeFromRouteType(route?.route_type);
        if (!mode) continue;

        const depart = departureInstant(dep);
        if (!depart) continue;

        const leaveWindow = leaveWindowForDate(depart, now);
        if (!leaveWindow) continue;
        if (
          route?.id == null ||
          dep.trip?.id == null ||
          dep.stop_sequence == null ||
          !dep.departure_time ||
          !scheduledDepartureInstant(dep)
        ) {
          continue;
        }

        let accessMeters: number | undefined;
        let accessMinutes = 20;
        if (options.userCoords) {
          const coordinates = stop.geometry?.coordinates;
          if (!coordinates) continue;
          accessMeters = haversineMeters(
            options.userCoords.lat,
            options.userCoords.lon,
            coordinates[1],
            coordinates[0],
          );
          accessMinutes = Math.max(
            3,
            Math.ceil((accessMeters * 1.25) / 70),
          );
        }
        const minutesUntilDeparture = (depart.getTime() - now) / 60_000;
        if (minutesUntilDeparture < accessMinutes + 8) continue;

        const candidate: Candidate = {
          dep,
          mode,
          stationLabel,
          boardingStop: stop,
          accessMeters,
          accessMinutes,
        };
        const key = `${dep.trip.id}|${dep.service_date ?? ''}|${dep.stop_sequence}`;
        const current = candidateByTrip.get(key);
        if (!current || depart < (departureInstant(current.dep) ?? depart)) {
          candidateByTrip.set(key, candidate);
        }
      }
    }
  }

  const candidates = [...candidateByTrip.values()]
    .sort((a, b) => {
      const priority = (candidate: Candidate) => {
        const route = candidate.dep.trip?.route;
        const label = [
          route?.agency?.agency_name,
          route?.route_long_name,
          route?.route_short_name,
        ]
          .filter(Boolean)
          .join(' ');
        if (candidate.mode === 'train' || candidate.mode === 'ferry') return 0;
        if (/amtrak|flix|greyhound|intercity|coastal|commuter/i.test(label)) {
          return 1;
        }
        return 2;
      };
      const priorityDiff = priority(a) - priority(b);
      if (priorityDiff !== 0) return priorityDiff;
      const aTime = departureInstant(a.dep)?.getTime() ?? 0;
      const bTime = departureInstant(b.dep)?.getTime() ?? 0;
      return aTime - bTime;
    })
    .slice(0, maxTrips);

  const enriched = await Promise.all(
    candidates.map(async (candidate) => {
      const routeId = candidate.dep.trip!.route!.id!;
      const tripId = candidate.dep.trip!.id!;
      try {
        return { candidate, trip: await tripDetails(routeId, tripId) };
      } catch (error) {
        options.onPartial?.(
          error instanceof Error ? error.message : 'Transitland trip failed',
        );
        return { candidate, trip: null };
      }
    }),
  );

  for (const { candidate, trip } of enriched) {
    const { dep, mode, stationLabel, boardingStop } = candidate;
    if (!trip?.stop_times?.length) continue;

    const scheduledDeparture = scheduledDepartureInstant(dep);
    const depart = departureInstant(dep);
    if (!scheduledDeparture || !depart) continue;

    const destinations = buildDirectDestinations({
      stopTimes: trip.stop_times,
      boardingSequence: dep.stop_sequence!,
      boardingDepartureTime: dep.departure_time!,
      scheduledDepartureAt: scheduledDeparture.toISOString(),
      delaySeconds: projectedDelaySeconds(dep),
    });
    const route = dep.trip?.route;
    const agency =
      route?.agency?.agency_name || route?.route_short_name || 'Transit operator';
    const routeLongName = route?.route_long_name?.replace(
      new RegExp(`^${(route.route_short_name ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[-–—:]?\\s*`, 'i'),
      '',
    );
    const routeLabel = [route?.route_short_name, routeLongName]
      .filter(Boolean)
      .filter((value, index, all) => all.indexOf(value) === index)
      .join(' · ');
    const hasLiveDeparture = Boolean(
      dep.departure?.estimated_utc || dep.departure?.estimated_local,
    );

    for (const destination of destinations) {
      const leaveWindow = leaveWindowForDate(depart, now);
      if (!leaveWindow) continue;
      const key = `${dep.trip?.id}-${destination.stopId ?? destination.city}`;
      escapes.push({
        id: `live-tl-${key}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120),
        mode,
        origin: {
          ...city.origin,
          city: options.userCoords ? 'Your location' : city.origin.city,
          stationOrTerminal: stationLabel,
        },
        destination: {
          city: destination.city,
          region: destination.region,
          stationOrTerminal: destination.stopName,
        },
        departsAt: depart.toISOString(),
        arrivesAt: destination.arrivesAt,
        durationMinutes: destination.durationMinutes,
        leaveWindow,
        returnHint: 'one-way',
        truthLabels: [
          hasLiveDeparture ? 'Live departure' : 'Scheduled departure',
          destination.arrivalConfidence === 'projected'
            ? 'Projected arrival'
            : 'Scheduled arrival',
          'Direct',
          'Check operator',
        ],
        operator: {
          name: agency,
          url: route?.route_url || undefined,
        },
        headline: '',
        subline: [
          routeLabel,
          `board at ${stationLabel}`,
          candidate.accessMeters != null
            ? `${formatStraightLineMeters(candidate.accessMeters)} · about ${candidate.accessMinutes} min estimated access`
            : 'access time not routed',
        ]
          .filter(Boolean)
          .join(' · '),
        notes:
          destination.arrivalConfidence === 'projected'
            ? 'Direct trip from Transitland GTFS. The published downstream arrival is shifted by the current departure delay; confirm with the operator.'
            : 'Direct trip from Transitland GTFS. Arrival is from the published stop-time schedule; confirm with the operator.',
        source: 'live',
        itinerary: {
          kind: 'direct',
          boardingStop: stationLabel,
          alightingStop: destination.stopName,
          routeLabel: routeLabel || undefined,
          accessMinutes: candidate.accessMinutes,
          accessMeters: candidate.accessMeters,
          arrivalConfidence: destination.arrivalConfidence,
        },
      });
    }
  }

  return escapes
    .sort(
      (a, b) =>
        new Date(a.arrivesAt).getTime() - new Date(b.arrivesAt).getTime(),
    )
    .slice(0, 32);
}
