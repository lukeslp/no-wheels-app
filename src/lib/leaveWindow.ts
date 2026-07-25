import type { LeaveBy } from '@/types/escape';

/** Minutes after "now" that each leave option covers. */
export const LEAVE_HORIZON_MINUTES: Record<LeaveBy, number> = {
  now: 45,
  '4hours': 4 * 60,
  '8hours': 8 * 60,
  /** Through end of next calendar day-ish (~36h). */
  tomorrow: 36 * 60,
};

export const LEAVE_RANK: Record<LeaveBy, number> = {
  now: 0,
  '4hours': 1,
  '8hours': 2,
  tomorrow: 3,
};

/**
 * Smallest leave window that still catches a departure in `minutesFromNow`.
 * Returns null if beyond our max horizon.
 */
export function leaveWindowForOffset(minutesFromNow: number): LeaveBy | null {
  if (minutesFromNow < -10) return null;
  if (minutesFromNow <= LEAVE_HORIZON_MINUTES.now) return 'now';
  if (minutesFromNow <= LEAVE_HORIZON_MINUTES['4hours']) return '4hours';
  if (minutesFromNow <= LEAVE_HORIZON_MINUTES['8hours']) return '8hours';
  if (minutesFromNow <= LEAVE_HORIZON_MINUTES.tomorrow) return 'tomorrow';
  return null;
}

export function leaveWindowForDate(
  depart: Date,
  nowMs = Date.now(),
): LeaveBy | null {
  const mins = (depart.getTime() - nowMs) / 60_000;
  return leaveWindowForOffset(mins);
}

export function leaveFits(
  escapeWindow: LeaveBy,
  selected: LeaveBy,
): boolean {
  return LEAVE_RANK[escapeWindow] <= LEAVE_RANK[selected];
}

export function parseLeaveBy(value: unknown): LeaveBy {
  if (
    value === 'now' ||
    value === '4hours' ||
    value === '8hours' ||
    value === 'tomorrow'
  ) {
    return value;
  }
  // Back-compat with old deep links / caches
  if (value === '30min' || value === '1hour') return '4hours';
  return 'now';
}

export function leaveByLabel(leaveBy: LeaveBy): string {
  switch (leaveBy) {
    case 'now':
      return 'now';
    case '4hours':
      return 'within 4 hours';
    case '8hours':
      return 'within 8 hours';
    case 'tomorrow':
      return 'by tomorrow';
  }
}
