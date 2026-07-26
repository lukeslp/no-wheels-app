import assert from 'node:assert/strict';
import {
  farEndFromRoute,
  looksLikePlace,
  resolveEscapeDestination,
} from './placeDestination';

assert.equal(looksLikePlace('Sacramento'), true);
assert.equal(looksLikePlace('Las Vegas'), true);
assert.equal(looksLikePlace('Harbor Gateway Transit Center'), true);
assert.equal(looksLikePlace('Bay Area'), true);

assert.equal(looksLikePlace('Metro J Line (Silver) 910/950'), false);
assert.equal(looksLikePlace('Metro Local Line'), false);
assert.equal(looksLikePlace('Metro Express Line'), false);
assert.equal(looksLikePlace('910/950'), false);
assert.equal(looksLikePlace('Greyhound US0831'), false);
assert.equal(looksLikePlace('45'), false);
assert.equal(looksLikePlace('Inbound'), false);
assert.equal(looksLikePlace('Northbound'), false);
assert.equal(looksLikePlace('Not in Service'), false);

assert.equal(
  farEndFromRoute('Los Angeles - Las Vegas', 'Los Angeles'),
  'Las Vegas',
);
assert.equal(
  farEndFromRoute('Sacramento - Los Angeles', 'Los Angeles'),
  'Sacramento',
);
assert.equal(
  farEndFromRoute('Los Angeles - Phoenix - Dallas', 'Los Angeles'),
  'Dallas',
);
assert.equal(
  farEndFromRoute('Tijuana - Los Angeles - Bay Area', 'Los Angeles'),
  'Bay Area',
);
assert.equal(
  farEndFromRoute('Los Angeles -> San Jose', 'Los Angeles'),
  'San Jose',
);
assert.equal(
  farEndFromRoute('Metro J Line (Silver) 910/950', 'Los Angeles'),
  null,
);

assert.equal(
  resolveEscapeDestination({
    headsign: null,
    routeLongName: 'Metro J Line (Silver) 910/950',
    originCity: 'Los Angeles',
  }),
  null,
);

assert.equal(
  resolveEscapeDestination({
    headsign: null,
    routeLongName: 'Los Angeles - Sacramento',
    originCity: 'Los Angeles',
  }),
  'Sacramento',
);

assert.equal(
  resolveEscapeDestination({
    headsign: 'El Monte Station',
    routeLongName: 'Metro J Line (Silver) 910/950',
    originCity: 'Los Angeles',
  }),
  'El Monte Station',
);

assert.equal(
  resolveEscapeDestination({
    headsign: null,
    routeLongName: 'Metro Local Line',
    routeShortName: '45',
    originCity: 'Los Angeles',
  }),
  null,
);

// "la" must not match inside "Dallas"
assert.equal(
  resolveEscapeDestination({
    headsign: null,
    routeLongName: 'Los Angeles - Phoenix - Dallas',
    originCity: 'Los Angeles',
  }),
  'Dallas',
);

assert.equal(
  resolveEscapeDestination({
    headsign: 'Los Angeles, CA',
    routeLongName: 'Los Angeles - San Diego',
    originCity: 'Los Angeles',
  }),
  'San Diego',
);

assert.equal(
  resolveEscapeDestination({
    headsign: 'Outbound',
    routeLongName: 'Metro Local Line',
    originCity: 'Los Angeles',
  }),
  null,
);

console.log('placeDestination tests passed');
