import { getCity } from '@/data/cities';
import { filterEscapes } from '@/data/filterEscapes';
import {
  fetchAviationstackEscapes,
  hasAviationstackKey,
} from '@/data/providers/aviationstack';
import { fetchCityBikesEscapes } from '@/data/providers/citybikes';
import { fetchOpenSkyEscapes } from '@/data/providers/opensky';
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
  /** Max wait per live provider (ms). Default 12s. */
  liveTimeoutMs?: number;
};

/**
 * Live-only board: Transitland + OpenSky + CityBikes (+ optional Aviationstack).
 * No sample/fixture cards.
 */
export async function loadEscapes(
  query: EscapeQuery,
  options: LoadEscapesOptions = {},
): Promise<EscapeQueryResult> {
  const city = getCity(query.cityId);
  const timeoutMs = options.liveTimeoutMs ?? 12_000;
  const errors: string[] = [];
  const userCoords =
    query.userLat != null && query.userLon != null
      ? { lat: query.userLat, lon: query.userLon }
      : null;

  const tasks: Promise<Escape[]>[] = [
    settleWithTimeout(fetchOpenSkyEscapes(city), timeoutMs, [], 'OpenSky').then(
      (r) => {
        if (r.error) errors.push(r.error);
        return r.value;
      },
    ),
    settleWithTimeout(
      fetchCityBikesEscapes(city, { userCoords }),
      Math.min(timeoutMs, 10_000),
      [],
      'CityBikes',
    ).then((r) => {
      if (r.error) errors.push(r.error);
      return r.value;
    }),
  ];

  if (hasTransitlandKey()) {
    tasks.push(
      settleWithTimeout(
        fetchTransitlandEscapes(city, { userCoords }),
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

  if (hasAviationstackKey()) {
    tasks.push(
      settleWithTimeout(
        fetchAviationstackEscapes(city),
        Math.min(timeoutMs, 8_000),
        [],
        'Aviationstack',
      ).then((r) => {
        if (r.error) errors.push(r.error);
        return r.value;
      }),
    );
  }

  const batches = await Promise.all(tasks);
  const live = dedupeEscapes(batches.flat());
  const results = filterEscapes(live, query);

  return {
    query,
    results,
    generatedAt: formatAsOf(),
    dataSource: results.length > 0 ? 'live' : 'live',
    cityLabel: city.label,
    error:
      results.length === 0 && errors.length
        ? errors.filter((e) => !/timed out/i.test(e)).join('; ') ||
          (errors.some((e) => /timed out/i.test(e))
            ? 'Live sources timed out'
            : undefined)
        : results.length === 0 && !hasTransitlandKey()
          ? 'Add EXPO_PUBLIC_TRANSITLAND_API_KEY to .env and restart Metro'
          : undefined,
  };
}

function dedupeEscapes(escapes: Escape[]): Escape[] {
  const seen = new Set<string>();
  const out: Escape[] = [];
  for (const escape of escapes) {
    const key = [
      escape.mode,
      escape.destination.city,
      escape.departsAt.slice(0, 16),
      escape.operator.name,
    ].join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(escape);
  }
  return out;
}

let lastBoard: Escape[] = [];

export function rememberBoard(escapes: Escape[]) {
  lastBoard = escapes;
}

export function findEscape(id: string): Escape | undefined {
  return lastBoard.find((e) => e.id === id);
}
