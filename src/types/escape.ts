export type Mode = 'flight' | 'train' | 'bus' | 'ferry' | 'bike';

export type TruthLabel =
  | 'Live'
  | 'Scheduled'
  | 'Delayed'
  | 'Seats unknown'
  | 'Check operator'
  | 'Fare available';

/** How soon the user can head out. */
export type LeaveBy = 'now' | '4hours' | '8hours' | 'tomorrow';

export type ReturnBy = 'tonight' | 'tomorrow' | 'weekend' | 'one-way';

export type Origin = {
  city: string;
  code?: string;
  icao?: string;
  timezone: string;
};

export type Destination = {
  city: string;
  region?: string;
  stationOrTerminal?: string;
  code?: string;
};

export type Fare = {
  amount: number;
  currency: 'USD';
  isEstimate: boolean;
  label?: string;
};

export type DataSource = 'live' | 'sample' | 'mixed';

export type Escape = {
  id: string;
  mode: Mode;
  origin: Origin;
  destination: Destination;
  departsAt: string;
  arrivesAt: string;
  /** True only when the source confirms this option has already departed. */
  hasDeparted?: boolean;
  durationMinutes: number;
  leaveWindow: LeaveBy;
  returnHint: ReturnBy;
  truthLabels: TruthLabel[];
  operator: {
    name: string;
    url?: string;
  };
  fare?: Fare;
  headline: string;
  subline?: string;
  notes?: string;
  /** live = from network API; sample = curated board */
  source?: 'live' | 'sample';
};

export type EscapeQuery = {
  leaveBy: LeaveBy;
  returnBy: ReturnBy;
  cityId: string;
  /** Optional GPS for Transitland “near me” stop search */
  userLat?: number;
  userLon?: number;
};

export type EscapeQueryResult = {
  query: EscapeQuery;
  results: Escape[];
  generatedAt: string;
  dataSource: DataSource;
  cityLabel: string;
  error?: string;
};
