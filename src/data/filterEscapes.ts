import type { Escape, EscapeQuery, LeaveBy, ReturnBy } from '@/types/escape';

const LEAVE_RANK: Record<LeaveBy, number> = {
  now: 0,
  '30min': 1,
  '1hour': 2,
};

function leaveFits(escapeWindow: LeaveBy, selected: LeaveBy): boolean {
  return LEAVE_RANK[escapeWindow] <= LEAVE_RANK[selected];
}

function returnFits(hint: ReturnBy, selected: ReturnBy): boolean {
  if (selected === 'one-way') return true;
  if (hint === 'one-way') return true;
  return hint === selected;
}

/**
 * Filter and rank fixture escapes for the board.
 * Max 5. Sooner departures first; light mode diversity as a tie-break.
 */
export function filterEscapes(
  escapes: Escape[],
  query: EscapeQuery,
  limit = 5,
): Escape[] {
  const filtered = escapes.filter(
    (escape) =>
      leaveFits(escape.leaveWindow, query.leaveBy) &&
      returnFits(escape.returnHint, query.returnBy),
  );

  const modeCounts = new Map<string, number>();

  return filtered
    .slice()
    .sort((a, b) => {
      const timeDiff =
        new Date(a.departsAt).getTime() - new Date(b.departsAt).getTime();
      if (timeDiff !== 0) return timeDiff;

      const aCount = modeCounts.get(a.mode) ?? 0;
      const bCount = modeCounts.get(b.mode) ?? 0;
      return aCount - bCount;
    })
    .slice(0, limit)
    .map((escape) => {
      modeCounts.set(escape.mode, (modeCounts.get(escape.mode) ?? 0) + 1);
      return escape;
    });
}

export function parseLeaveBy(value: unknown): LeaveBy {
  if (value === 'now' || value === '30min' || value === '1hour') return value;
  return 'now';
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
