import assert from 'node:assert/strict';
import {
  bikeMinutesForMeters,
  formatStraightLineMeters,
  formatWalkMeters,
  haversineMeters,
} from './geo';

// Roughly downtown LA → Union Station (~2.5–3.5 km depending on points)
const d = haversineMeters(34.0522, -118.2437, 34.0561, -118.2342);
assert.ok(d > 500 && d < 2000, `unexpected LA center→Union distance ${d}`);

assert.equal(formatWalkMeters(40), 'at your feet');
assert.ok(formatWalkMeters(350).includes('m walk'));
assert.ok(formatWalkMeters(2500).includes('km'));
assert.equal(formatStraightLineMeters(350), '350 m straight-line');
assert.equal(formatStraightLineMeters(2500), '2.5 km straight-line');

assert.ok(bikeMinutesForMeters(0) >= 5);
assert.ok(bikeMinutesForMeters(14_000) >= 55 && bikeMinutesForMeters(14_000) <= 65);

console.log('geo tests passed');
