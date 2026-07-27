import { leaveFits, parseLeaveBy } from '@/lib/leaveWindow';
import type { Escape, EscapeQuery, ReturnBy } from '@/types/escape';

export { parseLeaveBy } from '@/lib/leaveWindow';

/**
 * Filter verified outbound itineraries and rank by earliest real arrival.
 * ReturnBy remains in deep links for compatibility but is not used until a
 * reverse itinerary can be verified.
 */
export function filterEscapes(
  escapes: Escape[],
  query: EscapeQuery,
  limit = 14,
): Escape[] {
  const filtered = escapes.filter(
    (escape) => leaveFits(escape.leaveWindow, query.leaveBy),
  );

  return filtered
    .slice()
    .sort((a, b) => {
      const liveRank = (e: Escape) => (e.source === 'live' ? 0 : 1);
      const liveDiff = liveRank(a) - liveRank(b);
      if (liveDiff !== 0) return liveDiff;

      return (
        new Date(a.arrivesAt).getTime() - new Date(b.arrivesAt).getTime()
      );
    })
    .slice(0, limit);
}

export function parseReturnBy(value: unknown): ReturnBy {
  if (
    value === 'tonight' ||
    value === 'tomorrow' ||
    value === 'weekend' ||
    value === 'one-way'
  ) {
    return value;
  }
  return 'tonight';
}

export function getEscapeById(
  escapes: Escape[],
  id: string | undefined,
): Escape | undefined {
  if (!id) return undefined;
  return escapes.find((escape) => escape.id === id);
}
