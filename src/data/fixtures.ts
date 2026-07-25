import type { Escape, Mode, Origin, ReturnBy, TruthLabel } from '@/types/escape';
import { getCity } from '@/data/cities';
import { leaveWindowForOffset } from '@/lib/leaveWindow';

type Template = {
  id: string;
  mode: Mode;
  city: string;
  destCity: string;
  destRegion?: string;
  destTerminal?: string;
  destCode?: string;
  /** minutes from "now" until departure */
  departInMin: number;
  durationMinutes: number;
  returnHint: ReturnBy;
  truthLabels: TruthLabel[];
  operator: { name: string; url?: string };
  fare?: { amount: number; label?: string };
  headline: string;
  subline?: string;
  notes?: string;
};

/**
 * Curated multi-city boards. Times are offsets from now so the board
 * always has reachable departures (sample data, not sold inventory).
 * Each city has several escapes within the "ready now" window so the board
 * never looks empty on first open.
 */
const TEMPLATES: Template[] = [
  // —— Los Angeles ——
  {
    id: 'lax-sb-bus',
    mode: 'bus',
    city: 'lax',
    destCity: 'Santa Barbara',
    destRegion: 'CA',
    departInMin: 25,
    durationMinutes: 150,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown', 'Check operator'],
    operator: { name: 'FlixBus', url: 'https://www.flixbus.com' },
    fare: { amount: 28, label: 'from ~$28' },
    headline: 'Santa Barbara by bus',
    subline: 'Intercity · downtown lot',
  },
  {
    id: 'lax-sd-train',
    mode: 'train',
    city: 'lax',
    destCity: 'San Diego',
    destRegion: 'CA',
    destTerminal: 'Santa Fe Depot',
    departInMin: 40,
    durationMinutes: 175,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: { name: 'Amtrak Pacific Surfliner', url: 'https://www.amtrak.com' },
    fare: { amount: 42, label: 'from ~$42' },
    headline: 'Surfliner to San Diego',
    subline: 'Union Station → Santa Fe Depot',
  },
  {
    id: 'lax-las-air',
    mode: 'flight',
    city: 'lax',
    destCity: 'Las Vegas',
    destRegion: 'NV',
    destCode: 'LAS',
    departInMin: 55,
    durationMinutes: 75,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: { name: 'Southwest Airlines', url: 'https://www.southwest.com' },
    fare: { amount: 64, label: 'from ~$64' },
    headline: 'Vegas nonstop',
    subline: 'LAX → LAS',
  },
  {
    id: 'lax-psp-air',
    mode: 'flight',
    city: 'lax',
    destCity: 'Palm Springs',
    destRegion: 'CA',
    destCode: 'PSP',
    departInMin: 80,
    durationMinutes: 55,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'Alaska Airlines', url: 'https://www.alaskaair.com' },
    fare: { amount: 89, label: 'from ~$89' },
    headline: 'Palm Springs before dinner',
    subline: 'LAX → PSP · nonstop',
    notes: 'Sample schedule. Verify fare and seats with the airline.',
  },
  {
    id: 'lax-catalina-ferry',
    mode: 'ferry',
    city: 'lax',
    destCity: 'Avalon',
    destRegion: 'CA',
    destTerminal: 'Catalina Island',
    departInMin: 95,
    durationMinutes: 75,
    returnHint: 'tomorrow',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: {
      name: 'Catalina Express',
      url: 'https://www.catalinaexpress.com',
    },
    fare: { amount: 80, label: 'from ~$80' },
    headline: 'Catalina Island ferry',
    subline: 'San Pedro / Long Beach',
  },
  {
    id: 'lax-phx-air',
    mode: 'flight',
    city: 'lax',
    destCity: 'Phoenix',
    destRegion: 'AZ',
    destCode: 'PHX',
    departInMin: 110,
    durationMinutes: 85,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'American Airlines', url: 'https://www.aa.com' },
    fare: { amount: 99, label: 'from ~$99' },
    headline: 'Phoenix hop',
    subline: 'LAX → PHX',
  },

  // —— Seattle ——
  {
    id: 'sea-bainbridge',
    mode: 'ferry',
    city: 'sea',
    destCity: 'Bainbridge Island',
    destRegion: 'WA',
    destTerminal: 'Bainbridge Ferry Terminal',
    departInMin: 20,
    durationMinutes: 35,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: {
      name: 'Washington State Ferries',
      url: 'https://wsdot.wa.gov/travel/washington-state-ferries',
    },
    headline: 'Bainbridge walk-on',
    subline: 'WSF · Colman Dock',
  },
  {
    id: 'sea-van-bus',
    mode: 'bus',
    city: 'sea',
    destCity: 'Vancouver',
    destRegion: 'BC',
    destTerminal: 'Pacific Central Station',
    departInMin: 35,
    durationMinutes: 275,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown', 'Check operator'],
    operator: { name: 'FlixBus', url: 'https://www.flixbus.com' },
    fare: { amount: 45, label: 'from ~$45' },
    headline: 'Bus to Vancouver BC',
    subline: 'Border crossing · bring ID',
  },
  {
    id: 'sea-pdx-train',
    mode: 'train',
    city: 'sea',
    destCity: 'Portland',
    destRegion: 'OR',
    destTerminal: 'Union Station',
    departInMin: 70,
    durationMinutes: 215,
    returnHint: 'tomorrow',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: { name: 'Amtrak Cascades', url: 'https://www.amtrak.com/cascades' },
    fare: { amount: 38, label: 'from ~$38' },
    headline: 'Cascades to Portland',
    subline: 'King Street Station',
  },
  {
    id: 'sea-yvr-air',
    mode: 'flight',
    city: 'sea',
    destCity: 'Vancouver',
    destRegion: 'BC',
    destCode: 'YVR',
    departInMin: 90,
    durationMinutes: 55,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'Alaska Airlines', url: 'https://www.alaskaair.com' },
    fare: { amount: 129, label: 'from ~$129' },
    headline: 'Flight to YVR',
    subline: 'SEA → YVR · passport',
  },
  {
    id: 'sea-bli-train',
    mode: 'train',
    city: 'sea',
    destCity: 'Bellingham',
    destRegion: 'WA',
    departInMin: 100,
    durationMinutes: 135,
    returnHint: 'tonight',
    truthLabels: ['Delayed', 'Fare available'],
    operator: { name: 'Amtrak Cascades', url: 'https://www.amtrak.com/cascades' },
    fare: { amount: 28, label: 'from ~$28' },
    headline: 'Bellingham (running late)',
    subline: 'Cascades · recheck status',
  },

  // —— San Francisco Bay ——
  {
    id: 'sfo-ferry-tib',
    mode: 'ferry',
    city: 'sfo',
    destCity: 'Tiburon',
    destRegion: 'CA',
    departInMin: 25,
    durationMinutes: 30,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: {
      name: 'Golden Gate Ferry',
      url: 'https://www.goldengate.org/ferry',
    },
    headline: 'Ferry to Tiburon',
    subline: 'Ferry Building · walk-on',
  },
  {
    id: 'sfo-sac-train',
    mode: 'train',
    city: 'sfo',
    destCity: 'Sacramento',
    destRegion: 'CA',
    destTerminal: 'Sacramento Valley Station',
    departInMin: 45,
    durationMinutes: 120,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: { name: 'Capitol Corridor', url: 'https://www.capitolcorridor.org' },
    fare: { amount: 36, label: 'from ~$36' },
    headline: 'Capitol Corridor to Sac',
    subline: 'Emeryville / Oakland board',
  },
  {
    id: 'sfo-rno-air',
    mode: 'flight',
    city: 'sfo',
    destCity: 'Reno',
    destRegion: 'NV',
    destCode: 'RNO',
    departInMin: 75,
    durationMinutes: 70,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'United Airlines', url: 'https://www.united.com' },
    fare: { amount: 98, label: 'from ~$98' },
    headline: 'Reno nonstop',
    subline: 'SFO → RNO',
  },
  {
    id: 'sfo-lax-bus',
    mode: 'bus',
    city: 'sfo',
    destCity: 'Los Angeles',
    destRegion: 'CA',
    departInMin: 50,
    durationMinutes: 420,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: { name: 'FlixBus', url: 'https://www.flixbus.com' },
    fare: { amount: 39, label: 'from ~$39' },
    headline: 'Overnight energy to LA',
    subline: 'Intercity bus',
  },

  // —— New York ——
  {
    id: 'nyc-phl-train',
    mode: 'train',
    city: 'nyc',
    destCity: 'Philadelphia',
    destRegion: 'PA',
    destTerminal: '30th Street Station',
    departInMin: 30,
    durationMinutes: 90,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: { name: 'Amtrak Northeast Regional', url: 'https://www.amtrak.com' },
    fare: { amount: 49, label: 'from ~$49' },
    headline: 'Regional to Philly',
    subline: 'Moynihan Train Hall',
  },
  {
    id: 'nyc-bos-bus',
    mode: 'bus',
    city: 'nyc',
    destCity: 'Boston',
    destRegion: 'MA',
    departInMin: 25,
    durationMinutes: 250,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: { name: 'FlixBus', url: 'https://www.flixbus.com' },
    fare: { amount: 35, label: 'from ~$35' },
    headline: 'Bus to Boston',
    subline: 'Intercity',
  },
  {
    id: 'nyc-bos-air',
    mode: 'flight',
    city: 'nyc',
    destCity: 'Boston',
    destRegion: 'MA',
    destCode: 'BOS',
    departInMin: 70,
    durationMinutes: 75,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'JetBlue', url: 'https://www.jetblue.com' },
    fare: { amount: 119, label: 'from ~$119' },
    headline: 'Shuttle to Boston',
    subline: 'LGA / JFK → BOS',
  },
  {
    id: 'nyc-dca-air',
    mode: 'flight',
    city: 'nyc',
    destCity: 'Washington',
    destRegion: 'DC',
    destCode: 'DCA',
    departInMin: 95,
    durationMinutes: 90,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'American Airlines', url: 'https://www.aa.com' },
    fare: { amount: 140, label: 'from ~$140' },
    headline: 'Down to DCA',
    subline: 'Nonstop',
  },

  // —— Chicago ——
  {
    id: 'chi-mke-train',
    mode: 'train',
    city: 'chi',
    destCity: 'Milwaukee',
    destRegion: 'WI',
    destTerminal: 'Milwaukee Intermodal',
    departInMin: 30,
    durationMinutes: 90,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Fare available'],
    operator: { name: 'Amtrak Hiawatha', url: 'https://www.amtrak.com' },
    fare: { amount: 29, label: 'from ~$29' },
    headline: 'Hiawatha to Milwaukee',
    subline: 'Union Station',
  },
  {
    id: 'chi-stl-bus',
    mode: 'bus',
    city: 'chi',
    destCity: 'St. Louis',
    destRegion: 'MO',
    departInMin: 40,
    durationMinutes: 330,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Seats unknown', 'Check operator'],
    operator: { name: 'Greyhound', url: 'https://www.greyhound.com' },
    fare: { amount: 48, label: 'from ~$48' },
    headline: 'Bus to St. Louis',
    subline: 'Intercity',
  },
  {
    id: 'chi-msp-air',
    mode: 'flight',
    city: 'chi',
    destCity: 'Minneapolis',
    destRegion: 'MN',
    destCode: 'MSP',
    departInMin: 85,
    durationMinutes: 95,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'United Airlines', url: 'https://www.united.com' },
    fare: { amount: 110, label: 'from ~$110' },
    headline: 'MSP nonstop',
    subline: 'ORD → MSP',
  },

  // —— Denver ——
  {
    id: 'den-cos-bus',
    mode: 'bus',
    city: 'den',
    destCity: 'Colorado Springs',
    destRegion: 'CO',
    departInMin: 25,
    durationMinutes: 100,
    returnHint: 'tonight',
    truthLabels: ['Scheduled', 'Seats unknown'],
    operator: { name: 'Bustang', url: 'https://ridebustang.com' },
    fare: { amount: 18, label: 'from ~$18' },
    headline: 'Bustang to the Springs',
    subline: 'State intercity bus',
  },
  {
    id: 'den-abq-air',
    mode: 'flight',
    city: 'den',
    destCity: 'Albuquerque',
    destRegion: 'NM',
    destCode: 'ABQ',
    departInMin: 70,
    durationMinutes: 80,
    returnHint: 'weekend',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'Southwest Airlines', url: 'https://www.southwest.com' },
    fare: { amount: 95, label: 'from ~$95' },
    headline: 'ABQ nonstop',
    subline: 'DEN → ABQ',
  },
  {
    id: 'den-slc-air',
    mode: 'flight',
    city: 'den',
    destCity: 'Salt Lake City',
    destRegion: 'UT',
    destCode: 'SLC',
    departInMin: 100,
    durationMinutes: 90,
    returnHint: 'one-way',
    truthLabels: ['Scheduled', 'Check operator'],
    operator: { name: 'Delta Air Lines', url: 'https://www.delta.com' },
    fare: { amount: 105, label: 'from ~$105' },
    headline: 'Salt Lake hop',
    subline: 'DEN → SLC',
  },
];

function materialize(template: Template, now = new Date()): Escape {
  const city = getCity(template.city);
  const origin: Origin = { ...city.origin };
  const depart = new Date(now.getTime() + template.departInMin * 60_000);
  const arrive = new Date(depart.getTime() + template.durationMinutes * 60_000);
  const leaveWindow = leaveWindowForOffset(template.departInMin);
  if (!leaveWindow) {
    // Should not happen for curated templates within horizon
    throw new Error(`template ${template.id} outside leave horizon`);
  }

  return {
    id: `${template.id}-${depart.getTime()}`,
    mode: template.mode,
    origin,
    destination: {
      city: template.destCity,
      region: template.destRegion,
      stationOrTerminal: template.destTerminal,
      code: template.destCode,
    },
    departsAt: depart.toISOString(),
    arrivesAt: arrive.toISOString(),
    durationMinutes: template.durationMinutes,
    leaveWindow,
    returnHint: template.returnHint,
    truthLabels: template.truthLabels,
    operator: template.operator,
    fare: template.fare
      ? {
          amount: template.fare.amount,
          currency: 'USD',
          isEstimate: true,
          label: template.fare.label,
        }
      : undefined,
    headline: template.headline,
    subline: template.subline,
    notes: template.notes,
    source: 'sample',
  };
}

/** Sample board for one city, times relative to now. */
export function getSampleEscapes(cityId: string, now = new Date()): Escape[] {
  return TEMPLATES.filter((t) => t.city === cityId).map((t) =>
    materialize(t, now),
  );
}

/** @deprecated use getSampleEscapes */
export const fixtures: Escape[] = getSampleEscapes('sea');
