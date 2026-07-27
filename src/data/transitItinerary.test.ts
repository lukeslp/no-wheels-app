import assert from 'node:assert/strict';
import {
  buildDirectDestinations,
  gtfsClockSeconds,
} from './transitItinerary';

assert.equal(gtfsClockSeconds('00:25:00'), 25 * 60);
assert.equal(gtfsClockSeconds('25:10:05'), 25 * 3600 + 10 * 60 + 5);
assert.equal(gtfsClockSeconds('12:75:00'), null);
assert.equal(gtfsClockSeconds('not-a-clock'), null);

const destinations = buildDirectDestinations({
  boardingSequence: 1,
  boardingDepartureTime: '00:25:00',
  scheduledDepartureAt: '2026-07-27T07:25:00.000Z',
  stopTimes: [
    {
      stop_sequence: 1,
      arrival_time: '00:25:00',
      departure_time: '00:25:00',
      stop: {
        stop_name: 'Los Angeles Union Station',
        geometry: { coordinates: [-118.2342, 34.0561] },
      },
    },
    {
      stop_sequence: 2,
      arrival_time: '01:40:00',
      drop_off_type: 0,
      stop: {
        stop_name: 'San Bernardino Depot',
        stop_id: 'san-bernardino',
        geometry: { coordinates: [-117.2898, 34.1083] },
      },
    },
    {
      stop_sequence: 3,
      arrival_time: '03:15:00',
      drop_off_type: 1,
      stop: {
        stop_name: 'Barstow Station',
        geometry: { coordinates: [-117.0173, 34.8958] },
      },
    },
    {
      stop_sequence: 4,
      arrival_time: '06:10:00',
      drop_off_type: 0,
      stop: {
        stop_name: 'Las Vegas Bus Terminal',
        stop_id: 'las-vegas',
        geometry: { coordinates: [-115.193697, 36.080564] },
      },
    },
  ],
});

assert.deepEqual(
  destinations.map((destination) => destination.city),
  ['San Bernardino', 'Las Vegas'],
);
assert.equal(destinations[0]?.durationMinutes, 75);
assert.equal(destinations[0]?.region, 'CA');
assert.equal(destinations[1]?.durationMinutes, 345);
assert.equal(destinations[1]?.arrivesAt, '2026-07-27T13:10:00.000Z');
assert.deepEqual(destinations[1]?.coordinates, {
  lat: 36.080564,
  lon: -115.193697,
});

const projected = buildDirectDestinations({
  boardingSequence: 1,
  boardingDepartureTime: '23:55:00',
  scheduledDepartureAt: '2026-07-27T06:55:00.000Z',
  delaySeconds: 10 * 60,
  stopTimes: [
    {
      stop_sequence: 1,
      arrival_time: '23:55:00',
      departure_time: '23:55:00',
      stop: {
        stop_name: 'Los Angeles Union Station',
        geometry: { coordinates: [-118.2342, 34.0561] },
      },
    },
    {
      stop_sequence: 2,
      arrival_time: '25:10:00',
      stop: {
        stop_name: 'San Diego Station',
        geometry: { coordinates: [-117.1611, 32.7157] },
      },
    },
  ],
});
assert.equal(projected[0]?.durationMinutes, 75);
assert.equal(projected[0]?.arrivalConfidence, 'projected');
assert.equal(projected[0]?.arrivesAt, '2026-07-27T08:20:00.000Z');

assert.deepEqual(
  buildDirectDestinations({
    boardingSequence: 9,
    boardingDepartureTime: '12:00:00',
    scheduledDepartureAt: '2026-07-27T19:00:00.000Z',
    stopTimes: [
      {
        stop_sequence: 1,
        departure_time: '12:00:00',
        stop: {
          stop_name: 'Los Angeles Union Station',
          geometry: { coordinates: [-118.2342, 34.0561] },
        },
      },
      {
        stop_sequence: 10,
        arrival_time: '13:00:00',
        stop: {
          stop_name: 'San Diego Station',
          geometry: { coordinates: [-117.1611, 32.7157] },
        },
      },
    ],
  }),
  [],
  'a departure that cannot be matched to its trip must be rejected',
);

const coordinateVerified = buildDirectDestinations({
  boardingSequence: 1,
  boardingDepartureTime: '09:00:00',
  scheduledDepartureAt: '2026-07-27T16:00:00.000Z',
  stopTimes: [
    {
      stop_sequence: 1,
      departure_time: '09:00:00',
      stop: {
        stop_name: 'Downtown street stop',
        geometry: { coordinates: [-119.6982, 34.4208] },
      },
    },
    {
      stop_sequence: 2,
      arrival_time: '09:20:00',
      stop: {
        stop_name: 'Carpinteria Ave at Maple',
        geometry: { coordinates: [-119.5185, 34.3989] },
      },
    },
    {
      stop_sequence: 3,
      arrival_time: '09:50:00',
      stop: {
        stop_name: 'Santa Barbara',
        geometry: { coordinates: [-119.6972, 34.4143] },
      },
    },
    {
      stop_sequence: 4,
      arrival_time: '11:00:00',
      stop: {
        stop_name: 'Plausible-sounding Mystery Terminal',
        geometry: { coordinates: [-110, 30] },
      },
    },
  ],
});

assert.deepEqual(
  coordinateVerified.map((destination) => destination.city),
  ['Carpinteria'],
  'coordinates establish locality; same-city and unverified stops are omitted',
);

const bareCityStop = buildDirectDestinations({
  boardingSequence: 1,
  boardingDepartureTime: '09:00:00',
  scheduledDepartureAt: '2026-07-27T16:00:00.000Z',
  stopTimes: [
    {
      stop_sequence: 1,
      departure_time: '09:00:00',
      stop: {
        stop_name: 'Carpinteria Avenue',
        geometry: { coordinates: [-119.5185, 34.3989] },
      },
    },
    {
      stop_sequence: 2,
      arrival_time: '09:30:00',
      stop: {
        stop_name: 'Santa Barbara',
        geometry: { coordinates: [-119.6972, 34.4143] },
      },
    },
  ],
});
assert.equal(
  bareCityStop[0]?.city,
  'Santa Barbara',
  'a bare stop name is accepted when its coordinates verify the locality',
);

console.log('transit itinerary tests passed');
