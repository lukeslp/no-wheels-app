import type { Escape, Origin } from '@/types/escape';

export const SEATTLE: Origin = {
  city: 'Seattle',
  code: 'SEA',
  timezone: 'America/Los_Angeles',
};

/** Fixed demo afternoon so the board feels stable during the fixture prototype. */
const DEMO_DAY = '2026-07-24';

function at(time: string): string {
  return `${DEMO_DAY}T${time}:00-07:00`;
}

export const fixtures: Escape[] = [
  {
    id: 'sea-bainbridge-wsf-01',
    mode: 'ferry',
    origin: SEATTLE,
    destination: {
      city: 'Bainbridge Island',
      region: 'WA',
      stationOrTerminal: 'Bainbridge Ferry Terminal',
    },
    departsAt: at('16:25'),
    arrivesAt: at('17:00'),
    durationMinutes: 35,
    leaveWindow: 'now',
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: {
      name: 'Washington State Ferries',
      url: 'https://wsdot.wa.gov/travel/washington-state-ferries',
    },
    headline: 'Salt air in 35 minutes',
    subline: 'WSF · Colman Dock walk-on',
    notes: 'Walk-on ferry. Vehicle wait unknown. Sunset on the water if you stand outside.',
  },
  {
    id: 'sea-pdx-cascades-01',
    mode: 'train',
    origin: SEATTLE,
    destination: {
      city: 'Portland',
      region: 'OR',
      stationOrTerminal: 'Union Station',
    },
    departsAt: at('17:05'),
    arrivesAt: at('20:40'),
    durationMinutes: 215,
    leaveWindow: '30min',
    returnHint: 'tomorrow',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: {
      name: 'Amtrak Cascades',
      url: 'https://www.amtrak.com/cascades',
    },
    fare: {
      amount: 38,
      currency: 'USD',
      isEstimate: true,
      label: 'from ~$38',
    },
    headline: 'Portland by evening train',
    subline: 'Cascades · King Street Station',
    notes: 'Coach estimate only. Arrive ~30 minutes early for boarding.',
  },
  {
    id: 'sea-yvr-air-01',
    mode: 'flight',
    origin: SEATTLE,
    destination: {
      city: 'Vancouver',
      region: 'BC',
      stationOrTerminal: 'YVR',
    },
    departsAt: at('18:10'),
    arrivesAt: at('19:05'),
    durationMinutes: 55,
    leaveWindow: '1hour',
    returnHint: 'weekend',
    truthLabels: ['Live', 'Check operator'],
    operator: {
      name: 'Alaska Airlines',
      url: 'https://www.alaskaair.com',
    },
    fare: {
      amount: 129,
      currency: 'USD',
      isEstimate: true,
      label: 'from ~$129',
    },
    headline: 'Another country before dark',
    subline: 'SEA → YVR · nonstop',
    notes: 'Passport required. Seats and fare change fast — verify before you leave for the airport.',
  },
  {
    id: 'sea-van-bus-01',
    mode: 'bus',
    origin: SEATTLE,
    destination: {
      city: 'Vancouver',
      region: 'BC',
      stationOrTerminal: 'Pacific Central Station',
    },
    departsAt: at('15:55'),
    arrivesAt: at('20:30'),
    durationMinutes: 275,
    leaveWindow: 'now',
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown', 'Check operator'],
    operator: {
      name: 'FlixBus',
      url: 'https://www.flixbus.com',
    },
    fare: {
      amount: 45,
      currency: 'USD',
      isEstimate: true,
      label: 'from ~$45',
    },
    headline: 'North with a backpack',
    subline: 'Intercity bus · downtown pickup',
    notes: 'Border crossing included. Bring ID. Seats not guaranteed until you check the operator.',
  },
  {
    id: 'sea-bellingham-cascades-01',
    mode: 'train',
    origin: SEATTLE,
    destination: {
      city: 'Bellingham',
      region: 'WA',
      stationOrTerminal: 'Bellingham Station',
    },
    departsAt: at('17:45'),
    arrivesAt: at('20:00'),
    durationMinutes: 135,
    leaveWindow: '1hour',
    returnHint: 'tonight',
    truthLabels: ['Delayed', 'Fare available'],
    operator: {
      name: 'Amtrak Cascades',
      url: 'https://www.amtrak.com/cascades',
    },
    fare: {
      amount: 28,
      currency: 'USD',
      isEstimate: true,
      label: 'from ~$28',
    },
    headline: 'Still time for Bellingham',
    subline: 'Cascades · running late',
    notes: 'Currently delayed. Leave-by assumes the posted delay holds. Recheck before you go.',
  },
];
