import { leaveFits, parseLeaveBy } from '@/lib/leaveWindow';
import type { Escape, EscapeQuery, ReturnBy } from '@/types/escape';

export { parseLeaveBy } from '@/lib/leaveWindow';

/**
 * Return vibe is soft — one-way always fits; broader nets keep the board full.
 */
function returnFits(hint: ReturnBy, selected: ReturnBy): boolean {
  if (selected === 'one-way' || hint === 'one-way') return true;
  if (selected === hint) return true;
  if (selected === 'tonight') return true;
  if (selected === 'tomorrow' && (hint === 'tonight' || hint === 'weekend')) {
    return true;
  }
  if (selected === 'weekend' && hint === 'tomorrow') return true;
  return false;
}

/**
 * Filter and rank board escapes.
 * Live cards first, then sooner departures.
 */
export function filterEscapes(
  escapes: Escape[],
  query: EscapeQuery,
  limit = 14,
): Escape[] {
  const filtered = escapes.filter(
    (escape) =>
      leaveFits(escape.leaveWindow, query.leaveBy) &&
      returnFits(escape.returnHint, query.returnBy),
  );

  return filtered
    .slice()
    .sort((a, b) => {
      const liveRank = (e: Escape) => (e.source === 'live' ? 0 : 1);
      const liveDiff = liveRank(a) - liveRank(b);
      if (liveDiff !== 0) return liveDiff;

      // Prefer bikes slightly when departure times tie (availability-now cards)
      const modeBoost = (e: Escape) => (e.mode === 'bike' ? -1 : 0);
      const modeDiff = modeBoost(a) - modeBoost(b);
      if (modeDiff !== 0) {
        const ta = new Date(a.departsAt).getTime();
        const tb = new Date(b.departsAt).getTime();
        // Only boost when within ~3 minutes so real schedules still win order
        if (Math.abs(ta - tb) < 3 * 60_000) return modeDiff;
      }

      return (
        new Date(a.departsAt).getTime() - new Date(b.departsAt).getTime()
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
