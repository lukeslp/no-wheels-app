import { getCity } from '@/data/cities';
import { filterEscapes } from '@/data/filterEscapes';
import {
  fetchTransitlandEscapes,
  hasTransitlandKey,
} from '@/data/providers/transitland';
import { settleWithTimeout } from '@/data/withTimeout';
import type {
  Escape,
  EscapeQuery,
  EscapeQueryResult,
} from '@/types/escape';
import { formatAsOf } from '@/lib/formatTime';

export type LoadEscapesOptions = {
  /** Max wait for the live provider pipeline (ms). Default 22s. */
  liveTimeoutMs?: number;
};

/**
 * Verified direct ground itineraries from Transitland trip stop-times.
 * Bikes and speculative flight schedules are intentionally excluded: neither
 * can yet answer the product's door-to-destination reachability question.
 */
export async function loadEscapes(
  query: EscapeQuery,
  options: LoadEscapesOptions = {},
): Promise<EscapeQueryResult> {
  const city = getCity(query.cityId);
  const timeoutMs = options.liveTimeoutMs ?? 22_000;
  const errors: string[] = [];
  let providerWasPartial = false;
  const userCoords =
    query.userLat != null && query.userLon != null
      ? { lat: query.userLat, lon: query.userLon }
      : null;

  const tasks: Promise<Escape[]>[] = [];

  if (hasTransitlandKey()) {
    tasks.push(
      settleWithTimeout(
        fetchTransitlandEscapes(city, {
          userCoords,
          leaveBy: query.leaveBy,
          maxTrips: 8,
          onPartial: () => {
            providerWasPartial = true;
          },
        }),
        timeoutMs,
        [],
        'Transitland',
      ).then((r) => {
        if (r.error) errors.push(r.error);
        return r.value;
      }),
    );
  } else {
    errors.push('Transitland key missing');
  }

  const batches = await Promise.all(tasks);
  const live = dedupeEscapes(batches.flat());
  const results = filterEscapes(live, query);

  return {
    query,
    results,
    generatedAt: formatAsOf(),
    dataSource: 'live',
    cityLabel: userCoords ? 'Your location' : city.label,
    warning:
      results.length > 0 && (providerWasPartial || errors.length > 0)
        ? 'Some transit requests did not finish. Showing only the verified itineraries that did.'
        : undefined,
    error:
      results.length === 0 && !hasTransitlandKey()
        ? 'Add EXPO_PUBLIC_TRANSITLAND_API_KEY to .env and restart Metro'
        : results.length === 0 && (errors.length || providerWasPartial)
          ? 'Live transit data did not finish enough complete itineraries. Try again.'
          : undefined,
  };
}

function dedupeEscapes(escapes: Escape[]): Escape[] {
  const byDestination = new Map<string, Escape>();
  for (const escape of escapes) {
    const key = `${escape.destination.city},${escape.destination.region ?? ''}`.toLowerCase();
    const current = byDestination.get(key);
    if (
      !current ||
      new Date(escape.arrivesAt).getTime() <
        new Date(current.arrivesAt).getTime()
    ) {
      byDestination.set(key, escape);
    }
  }
  return [...byDestination.values()];
}

let lastBoard: Escape[] = [];

export function rememberBoard(escapes: Escape[]) {
  lastBoard = escapes;
}

export function findEscape(id: string): Escape | undefined {
  return lastBoard.find((e) => e.id === id);
}
