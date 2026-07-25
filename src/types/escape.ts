export type Mode = 'flight' | 'train' | 'bus' | 'ferry';

export type TruthLabel =
  | 'Live'
  | 'Scheduled'
  | 'Delayed'
  | 'Seats unknown'
  | 'Check operator'
  | 'Fare available';

export type LeaveBy = 'now' | '30min' | '1hour';

export type ReturnBy = 'tonight' | 'tomorrow' | 'weekend' | 'one-way';

export type Origin = {
  city: string;
  code?: string;
  timezone: string;
};

export type Destination = {
  city: string;
  region?: string;
  stationOrTerminal?: string;
};

export type Fare = {
  amount: number;
  currency: 'USD';
  isEstimate: boolean;
  label?: string;
};

export type Escape = {
  id: string;
  mode: Mode;
  origin: Origin;
  destination: Destination;
  departsAt: string;
  arrivesAt: string;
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
};

export type EscapeQuery = {
  leaveBy: LeaveBy;
  returnBy: ReturnBy;
};

export type EscapeQueryResult = {
  query: EscapeQuery;
  results: Escape[];
  generatedAt: string;
};
