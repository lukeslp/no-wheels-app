import { useMemo } from 'react';
import { filterEscapes, parseLeaveBy, parseReturnBy } from '@/data/filterEscapes';
import { fixtures } from '@/data/fixtures';
import { formatAsOf } from '@/lib/formatTime';
import type { EscapeQuery, EscapeQueryResult, LeaveBy, ReturnBy } from '@/types/escape';

type Params = {
  leaveBy?: string | string[];
  returnBy?: string | string[];
};

function first(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function useEscapeQuery(params: Params): EscapeQueryResult {
  return useMemo(() => {
    const query: EscapeQuery = {
      leaveBy: parseLeaveBy(first(params.leaveBy)),
      returnBy: parseReturnBy(first(params.returnBy)),
    };

    return {
      query,
      results: filterEscapes(fixtures, query),
      generatedAt: formatAsOf(),
    };
  }, [params.leaveBy, params.returnBy]);
}

export function leaveByLabel(leaveBy: LeaveBy): string {
  switch (leaveBy) {
    case 'now':
      return 'ready now';
    case '30min':
      return 'in 30 minutes';
    case '1hour':
      return 'in an hour';
  }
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
