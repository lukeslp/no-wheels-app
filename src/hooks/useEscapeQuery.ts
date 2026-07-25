import { useEffect, useState } from 'react';
import { parseCityId } from '@/data/cities';
import { parseReturnBy } from '@/data/filterEscapes';
import { loadEscapes, rememberBoard } from '@/data/repository';
import { leaveByLabel, parseLeaveBy } from '@/lib/leaveWindow';
import { formatAsOf } from '@/lib/formatTime';
import type {
  EscapeQuery,
  EscapeQueryResult,
  ReturnBy,
} from '@/types/escape';

export { leaveByLabel } from '@/lib/leaveWindow';

type Params = {
  leaveBy?: string | string[];
  returnBy?: string | string[];
  cityId?: string | string[];
  userLat?: string | string[];
  userLon?: string | string[];
};

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

function parseCoord(value: unknown): number | undefined {
  if (typeof value !== 'string' || value.length === 0) return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

function buildQuery(params: Params): EscapeQuery {
  return {
    leaveBy: parseLeaveBy(first(params.leaveBy)),
    returnBy: parseReturnBy(first(params.returnBy)),
    cityId: parseCityId(first(params.cityId)),
    userLat: parseCoord(first(params.userLat)),
    userLon: parseCoord(first(params.userLon)),
  };
}

function emptyResult(query: EscapeQuery): EscapeQueryResult {
  return {
    query,
    results: [],
    generatedAt: formatAsOf(),
    dataSource: 'live',
    cityLabel: '',
  };
}

export function useEscapeQuery(params: Params): EscapeQueryResult & {
  loading: boolean;
  loadingLive: boolean;
  refresh: () => void;
} {
  const query = buildQuery(params);
  const [result, setResult] = useState<EscapeQueryResult>(() =>
    emptyResult(query),
  );
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const nextQuery = buildQuery(params);

    setLoading(true);
    setResult(emptyResult(nextQuery));

    loadEscapes(nextQuery, { liveTimeoutMs: 12_000 })
      .then((next) => {
        if (cancelled) return;
        rememberBoard(next.results);
        setResult(next);
      })
      .catch((err) => {
        if (cancelled) return;
        setResult({
          ...emptyResult(nextQuery),
          error: err instanceof Error ? err.message : 'Failed to load live data',
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [params.leaveBy, params.returnBy, params.cityId, params.userLat, params.userLon, tick]);

  return {
    ...result,
    loading,
    loadingLive: loading,
    refresh: () => setTick((t) => t + 1),
  };
}

export function returnByLabel(returnBy: ReturnBy): string {
  switch (returnBy) {
    case 'tonight':
      return 'tonight';
    case 'tomorrow':
      return 'tomorrow';
    case 'weekend':
      return 'the weekend';
    case 'one-way':
      return 'one-way';
  }
}
