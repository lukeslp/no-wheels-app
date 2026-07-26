import assert from 'node:assert/strict';
import { fantasyLine } from './escapeCopy';
import { formatClock } from './formatTime';
import type { Escape } from '@/types/escape';

const scheduledFlight: Escape = {
  id: 'scheduled-flight',
  mode: 'flight',
  origin: {
    city: 'Los Angeles',
    code: 'LAX',
    timezone: 'America/Los_Angeles',
  },
  destination: { city: 'Chicago', code: 'ORD' },
  departsAt: '2026-07-26T22:00:00.000Z',
  arrivesAt: '2026-07-27T02:00:00.000Z',
  durationMinutes: 240,
  leaveWindow: '4hours',
  returnHint: 'one-way',
  truthLabels: ['Live', 'Check operator'],
  operator: { name: 'Airline' },
  headline: '',
  source: 'live',
};

assert.match(
  fantasyLine(scheduledFlight),
  /^You could be in CHICAGO by plane by /,
);
assert.doesNotMatch(
  fantasyLine(scheduledFlight),
  /could have been/,
);

assert.match(
  fantasyLine({ ...scheduledFlight, hasDeparted: true }),
  /^You could have been in CHICAGO by plane/,
);

const instant = '2026-01-15T18:00:00.000Z';
assert.equal(formatClock(instant, 'America/Los_Angeles'), '10:00 AM');
assert.equal(formatClock(instant, 'America/Denver'), '11:00 AM');
assert.equal(formatClock(instant, 'America/Chicago'), '12:00 PM');
assert.equal(formatClock(instant, 'America/New_York'), '1:00 PM');

console.log('escape copy tests passed');
