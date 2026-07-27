import { nearestKnownLocality } from '@/data/localities';

export type TransitStopTime = {
  arrival_time?: string | null;
  departure_time?: string | null;
  drop_off_type?: number | null;
  stop_sequence?: number | null;
  stop?: {
    id?: number;
    stop_id?: string;
    stop_name?: string;
    geometry?: { coordinates?: [number, number] };
  };
};

export type DirectDestination = {
  city: string;
  region: string;
  stopName: string;
  stopId?: string;
  coordinates?: { lat: number; lon: number };
  arrivesAt: string;
  durationMinutes: number;
  arrivalConfidence: 'scheduled' | 'projected';
};

/** Parse a GTFS clock without Date, preserving values beyond 24:00:00. */
export function gtfsClockSeconds(value: string | null | undefined): number | null {
  if (!value) return null;
  const match = /^(\d{1,3}):(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = Number(match[3]);
  if (
    !Number.isFinite(hours) ||
    minutes < 0 ||
    minutes > 59 ||
    seconds < 0 ||
    seconds > 59
  ) {
    return null;
  }
  return hours * 3600 + minutes * 60 + seconds;
}

export function buildDirectDestinations(args: {
  stopTimes: TransitStopTime[];
  boardingSequence: number;
  boardingDepartureTime: string;
  scheduledDepartureAt: string;
  delaySeconds?: number;
  minimumRideMinutes?: number;
}): DirectDestination[] {
  const boardingClock = gtfsClockSeconds(args.boardingDepartureTime);
  const scheduledDepartureMs = Date.parse(args.scheduledDepartureAt);
  if (boardingClock == null || !Number.isFinite(scheduledDepartureMs)) return [];

  const boardingCall = args.stopTimes.find(
    (call) => call.stop_sequence === args.boardingSequence,
  );
  if (
    !boardingCall ||
    (boardingCall.departure_time !== args.boardingDepartureTime &&
      boardingCall.arrival_time !== args.boardingDepartureTime)
  ) {
    return [];
  }

  const minimumRideMinutes = args.minimumRideMinutes ?? 10;
  const delaySeconds = Math.max(0, args.delaySeconds ?? 0);
  const byCity = new Map<string, DirectDestination>();
  const boardingCoordinates = boardingCall.stop?.geometry?.coordinates;
  const boardingLocality = nearestKnownLocality(
    boardingCoordinates
      ? { lat: boardingCoordinates[1], lon: boardingCoordinates[0] }
      : undefined,
  );

  for (const call of args.stopTimes) {
    if (call.stop_sequence == null || call.stop_sequence <= args.boardingSequence) {
      continue;
    }
    if (call.drop_off_type === 1) continue;

    const arrivalClock = gtfsClockSeconds(call.arrival_time);
    if (arrivalClock == null) continue;
    const durationSeconds = arrivalClock - boardingClock;
    if (durationSeconds < minimumRideMinutes * 60) continue;

    const coordinates = call.stop?.geometry?.coordinates;
    const stopName = call.stop?.stop_name?.trim();
    const locality = nearestKnownLocality(
      coordinates
        ? { lat: coordinates[1], lon: coordinates[0] }
        : undefined,
    );
    if (!stopName || !locality) continue;
    if (boardingLocality?.city === locality.city) continue;

    const destination: DirectDestination = {
      city: locality.city,
      region: locality.region,
      stopName,
      stopId: call.stop?.stop_id,
      coordinates:
        coordinates && coordinates.length === 2
          ? { lat: coordinates[1], lon: coordinates[0] }
          : undefined,
      arrivesAt: new Date(
        scheduledDepartureMs + durationSeconds * 1000 + delaySeconds * 1000,
      ).toISOString(),
      durationMinutes: Math.round(durationSeconds / 60),
      arrivalConfidence: delaySeconds > 0 ? 'projected' : 'scheduled',
    };

    const key = `${locality.city},${locality.region}`.toLowerCase();
    const current = byCity.get(key);
    if (!current || destination.arrivesAt < current.arrivesAt) {
      byCity.set(key, destination);
    }
  }

  return [...byCity.values()].sort((a, b) =>
    a.arrivesAt.localeCompare(b.arrivesAt),
  );
}
