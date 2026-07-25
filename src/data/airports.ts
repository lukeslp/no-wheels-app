/** Common ICAO → place label for OpenSky and live flight mapping. */
export const AIRPORTS: Record<
  string,
  { city: string; region?: string; iata?: string; name?: string }
> = {
  KLAX: { city: 'Los Angeles', region: 'CA', iata: 'LAX', name: 'LAX' },
  KBUR: { city: 'Burbank', region: 'CA', iata: 'BUR' },
  KSNA: { city: 'Santa Ana', region: 'CA', iata: 'SNA' },
  KSAN: { city: 'San Diego', region: 'CA', iata: 'SAN' },
  KSEA: { city: 'Seattle', region: 'WA', iata: 'SEA' },
  KPDX: { city: 'Portland', region: 'OR', iata: 'PDX' },
  KSFO: { city: 'San Francisco', region: 'CA', iata: 'SFO' },
  KOAK: { city: 'Oakland', region: 'CA', iata: 'OAK' },
  KSJC: { city: 'San Jose', region: 'CA', iata: 'SJC' },
  KLAS: { city: 'Las Vegas', region: 'NV', iata: 'LAS' },
  KPHX: { city: 'Phoenix', region: 'AZ', iata: 'PHX' },
  KDEN: { city: 'Denver', region: 'CO', iata: 'DEN' },
  KORD: { city: 'Chicago', region: 'IL', iata: 'ORD' },
  KMDW: { city: 'Chicago', region: 'IL', iata: 'MDW' },
  KJFK: { city: 'New York', region: 'NY', iata: 'JFK' },
  KLGA: { city: 'New York', region: 'NY', iata: 'LGA' },
  KEWR: { city: 'Newark', region: 'NJ', iata: 'EWR' },
  KBOS: { city: 'Boston', region: 'MA', iata: 'BOS' },
  KMIA: { city: 'Miami', region: 'FL', iata: 'MIA' },
  KATL: { city: 'Atlanta', region: 'GA', iata: 'ATL' },
  KDFW: { city: 'Dallas', region: 'TX', iata: 'DFW' },
  KAUS: { city: 'Austin', region: 'TX', iata: 'AUS' },
  KMSY: { city: 'New Orleans', region: 'LA', iata: 'MSY' },
  KSLC: { city: 'Salt Lake City', region: 'UT', iata: 'SLC' },
  KABQ: { city: 'Albuquerque', region: 'NM', iata: 'ABQ' },
  KSAF: { city: 'Santa Fe', region: 'NM', iata: 'SAF' },
  CYVR: { city: 'Vancouver', region: 'BC', iata: 'YVR' },
  CYYZ: { city: 'Toronto', region: 'ON', iata: 'YYZ' },
  KGEG: { city: 'Spokane', region: 'WA', iata: 'GEG' },
  KBOI: { city: 'Boise', region: 'ID', iata: 'BOI' },
  KRNO: { city: 'Reno', region: 'NV', iata: 'RNO' },
  KPSP: { city: 'Palm Springs', region: 'CA', iata: 'PSP' },
  KSBA: { city: 'Santa Barbara', region: 'CA', iata: 'SBA' },
  KSMF: { city: 'Sacramento', region: 'CA', iata: 'SMF' },
  PHNL: { city: 'Honolulu', region: 'HI', iata: 'HNL' },
};

export function lookupAirport(icao: string | null | undefined) {
  if (!icao) return undefined;
  return AIRPORTS[icao.toUpperCase()];
}

const AIRLINE_BY_CALLSIGN_PREFIX: Record<string, string> = {
  AAL: 'American Airlines',
  UAL: 'United Airlines',
  DAL: 'Delta Air Lines',
  SWA: 'Southwest Airlines',
  JBU: 'JetBlue',
  ASA: 'Alaska Airlines',
  SKW: 'SkyWest',
  SCX: 'Sun Country',
  FFT: 'Frontier',
  NKS: 'Spirit',
  HAL: 'Hawaiian Airlines',
  ACA: 'Air Canada',
  WJA: 'WestJet',
  ENY: 'Envoy Air',
  RPA: 'Republic Airways',
  JIA: 'PSA Airlines',
};

export function airlineFromCallsign(callsign: string | null | undefined): string {
  const raw = (callsign ?? '').trim().toUpperCase();
  if (!raw) return 'Airline';
  const prefix = raw.slice(0, 3);
  return (
    AIRLINE_BY_CALLSIGN_PREFIX[prefix] ??
    (raw.replace(/\d+$/, '').trim() || 'Airline')
  );
}
