import { airlineFromCallsign, lookupAirport } from '@/data/airports';
import type { City } from '@/data/cities';
import { fantasyLine } from '@/lib/escapeCopy';
import type { Escape } from '@/types/escape';

type OpenSkyFlight = {
  icao24: string;
  firstSeen: number;
  lastSeen: number;
  estDepartureAirport: string | null;
  estArrivalAirport: string | null;
  callsign: string | null;
};

/**
 * OpenSky Network — free, no key required for modest use.
 * Departures API returns recent wheels-up flights; destination ICAO is sparse
 * but when present we surface a Live escape card.
 * Docs: https://openskynetwork.github.io/opensky-api/rest.html
 */
export async function fetchOpenSkyEscapes(city: City): Promise<Escape[]> {
  const end = Math.floor(Date.now() / 1000);
  // OpenSky wants [begin, end] with end - begin <= 2 hours for anonymous? docs say 2h max interval historically; use 2h
  const begin = end - 2 * 60 * 60;

  const escapes: Escape[] = [];
  const seen = new Set<string>();

  await Promise.all(
    city.airports.map(async (airport) => {
      const url = `https://opensky-network.org/api/flights/departure?airport=${airport.icao}&begin=${begin}&end=${end}`;
      try {
        const res = await fetch(url);
        if (!res.ok) return;
        const rows = (await res.json()) as OpenSkyFlight[];
        if (!Array.isArray(rows)) return;

        for (const row of rows) {
          const arrival = row.estArrivalAirport?.toUpperCase();
          if (!arrival) continue;
          const dest = lookupAirport(arrival);
          if (!dest) continue;

          const callsign = (row.callsign ?? '').trim();
          const key = `${row.icao24}-${row.firstSeen}`;
          if (seen.has(key)) continue;
          seen.add(key);

          const depart = new Date(row.firstSeen * 1000);
          // OpenSky is recent departures (already left). Show as live "just left / airborne" board items
          // only if within the last ~90 minutes so it still feels same-day.
          const ageMin = (Date.now() - depart.getTime()) / 60_000;
          // Already departed; keep recent wheels-up as "what just left"
          if (ageMin > 120) continue;

          const durationGuess = Math.max(
            45,
            Math.round((row.lastSeen - row.firstSeen) / 60) + 60,
          );
          const arrive = new Date(depart.getTime() + durationGuess * 60_000);
          const airline = airlineFromCallsign(callsign);

          const draft: Escape = {
            id: `live-os-${key}`,
            mode: 'flight',
            origin: {
              ...city.origin,
              code: airport.iata,
              icao: airport.icao,
            },
            destination: {
              city: dest.city,
              region: dest.region,
              stationOrTerminal: dest.iata ?? arrival,
              code: dest.iata,
            },
            departsAt: depart.toISOString(),
            arrivesAt: arrive.toISOString(),
            hasDeparted: true,
            durationMinutes: durationGuess,
            leaveWindow: 'now',
            returnHint: 'one-way',
            truthLabels: ['Live', 'Seats unknown'],
            operator: {
              name: airline,
            },
            headline: '',
            subline: `${callsign || airline} · ${airport.iata} → ${dest.iata ?? arrival}`,
            notes:
              'Live ADS-B track (OpenSky). Already left — destination is estimated, not a ticket or a bookable seat.',
            source: 'live',
          };
          draft.headline = fantasyLine(draft);
          escapes.push(draft);
        }
      } catch {
        // Network blips — other live sources may still fill the board
      }
    }),
  );

  return escapes
    .sort(
      (a, b) =>
        new Date(b.departsAt).getTime() - new Date(a.departsAt).getTime(),
    )
    .slice(0, 5);
}
