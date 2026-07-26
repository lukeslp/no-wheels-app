import type { City } from '@/data/cities';
import { fantasyLine } from '@/lib/escapeCopy';
import { leaveWindowForOffset } from '@/lib/leaveWindow';
import type { Escape } from '@/types/escape';

type ASFlight = {
  flight_date?: string;
  flight_status?: string;
  departure?: {
    airport?: string;
    iata?: string;
    icao?: string;
    scheduled?: string;
    estimated?: string;
    terminal?: string;
    gate?: string;
    delay?: number;
  };
  arrival?: {
    airport?: string;
    iata?: string;
    icao?: string;
    scheduled?: string;
    estimated?: string;
    timezone?: string;
  };
  airline?: { name?: string; iata?: string };
  flight?: { iata?: string; icao?: string; number?: string };
};

/**
 * Optional live schedules via Aviationstack when EXPO_PUBLIC_AVIATIONSTACK_KEY is set.
 * Free tier is small (~100 req/mo) — use sparingly.
 * https://aviationstack.com/documentation
 */
export async function fetchAviationstackEscapes(
  city: City,
): Promise<Escape[]> {
  const key = process.env.EXPO_PUBLIC_AVIATIONSTACK_KEY;
  if (!key) return [];

  const iata = city.origin.code;
  if (!iata) return [];

  const url = `https://api.aviationstack.com/v1/flights?access_key=${encodeURIComponent(key)}&dep_iata=${encodeURIComponent(iata)}&flight_status=scheduled&limit=20`;

  try {
    const res = await fetch(url);
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: ASFlight[] };
    const rows = json.data ?? [];
    const now = Date.now();
    const escapes: Escape[] = [];

    for (const row of rows) {
      const depIso = row.departure?.estimated || row.departure?.scheduled;
      const arrIso = row.arrival?.estimated || row.arrival?.scheduled;
      if (!depIso || !arrIso) continue;
      const dep = new Date(depIso);
      const arr = new Date(arrIso);
      if (Number.isNaN(dep.getTime()) || dep.getTime() < now - 5 * 60_000) {
        continue;
      }
      const mins = Math.round((dep.getTime() - now) / 60_000);
      if (mins > 12 * 60) continue;

      const leaveWindow = leaveWindowForOffset(mins);
      if (!leaveWindow) continue;
      const duration = Math.max(
        30,
        Math.round((arr.getTime() - dep.getTime()) / 60_000),
      );
      const destCity =
        row.arrival?.airport?.replace(/\s+Airport.*$/i, '') ||
        row.arrival?.iata ||
        'Unknown';
      const airline = row.airline?.name || 'Airline';
      const flightNo = row.flight?.iata || row.flight?.number || '';
      const delayed = (row.departure?.delay ?? 0) > 15;

      const draft: Escape = {
        id: `live-as-${flightNo || dep.toISOString()}-${destCity}`,
        mode: 'flight',
        origin: city.origin,
        destination: {
          city: destCity,
          stationOrTerminal: row.arrival?.iata,
          code: row.arrival?.iata,
        },
        departsAt: dep.toISOString(),
        arrivesAt: arr.toISOString(),
        hasDeparted: false,
        durationMinutes: duration,
        leaveWindow,
        returnHint: 'one-way',
        truthLabels: delayed
          ? ['Live', 'Delayed', 'Check operator']
          : ['Live', 'Check operator'],
        operator: {
          name: airline,
        },
        headline: '',
        subline: `${flightNo || airline} · ${iata} → ${row.arrival?.iata ?? '—'}`,
        notes:
          'Live schedule from Aviationstack. Not a ticket — confirm with the airline before you leave for the airport.',
        source: 'live',
      };
      draft.headline = fantasyLine(draft);
      escapes.push(draft);
    }

    return escapes.slice(0, 8);
  } catch {
    return [];
  }
}

export function hasAviationstackKey(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_AVIATIONSTACK_KEY);
}
