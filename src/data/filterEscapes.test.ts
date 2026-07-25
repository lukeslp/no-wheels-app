import assert from 'node:assert/strict';
import { filterEscapes } from './filterEscapes';
import { getSampleEscapes } from './fixtures';
import { leaveWindowForOffset } from '@/lib/leaveWindow';

assert.equal(leaveWindowForOffset(20), 'now');
assert.equal(leaveWindowForOffset(120), '4hours');
assert.equal(leaveWindowForOffset(400), '8hours');
assert.equal(leaveWindowForOffset(20 * 60), 'tomorrow');
assert.equal(leaveWindowForOffset(48 * 60), null);

const fixtures = getSampleEscapes('sea');

const nowTonight = filterEscapes(fixtures, {
  leaveBy: 'now',
  returnBy: 'tonight',
  cityId: 'sea',
});

assert.ok(nowTonight.length > 0, 'ready-now should return escapes');
assert.ok(
  nowTonight.every((e) => e.leaveWindow === 'now'),
  'now window only includes leaveWindow=now',
);

const wide = filterEscapes(fixtures, {
  leaveBy: 'tomorrow',
  returnBy: 'one-way',
  cityId: 'sea',
});
assert.ok(wide.length >= nowTonight.length, 'tomorrow should be >= now');
assert.ok(wide.length <= fixtures.length, 'cannot exceed city fixture count');

const ordered = wide.map((e) => new Date(e.departsAt).getTime());
assert.deepEqual(
  ordered,
  [...ordered].sort((a, b) => a - b),
  'results should be sorted by departure time',
);

console.log('filterEscapes tests passed');
