import assert from 'node:assert/strict';
import { filterEscapes } from './filterEscapes';
import { fixtures } from './fixtures';

const nowTonight = filterEscapes(fixtures, {
  leaveBy: 'now',
  returnBy: 'tonight',
});

assert.ok(nowTonight.length > 0, 'ready-now + tonight should return escapes');
assert.ok(nowTonight.length <= 5, 'board max is 5');
assert.ok(
  nowTonight.every((e) => e.leaveWindow === 'now'),
  'now window only includes leaveWindow=now',
);

const wide = filterEscapes(fixtures, {
  leaveBy: '1hour',
  returnBy: 'one-way',
});
assert.equal(wide.length, fixtures.length, 'widest filters should show all fixtures');

const ordered = wide.map((e) => new Date(e.departsAt).getTime());
assert.deepEqual(
  ordered,
  [...ordered].sort((a, b) => a - b),
  'results should be sorted by departure time',
);

console.log('filterEscapes tests passed');
