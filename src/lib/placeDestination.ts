/**
 * Turn GTFS headsigns / route names into escape-board destinations:
 * cities and landmarks — not line IDs or product names.
 */

const ORIGIN_ALIASES: Record<string, string[]> = {
  'los angeles': ['la', 'lax', 'downtown la', 'union station', 'dtla'],
  seattle: ['sea', 'sea-tac', 'seatac'],
  'san francisco': ['sf', 'sfo', 'sf bay', 'bay area'],
  'san francisco bay': ['sf', 'sfo', 'bay area', 'oakland', 'berkeley'],
  'new york': ['nyc', 'ny', 'manhattan'],
  chicago: ['chi', 'ord'],
  denver: ['den'],
};

/** Product / connection labels that must never become "You could be in X". */
const ROUTE_PRODUCT =
  /\b(line|route|local|express|rapid|shuttle|trolley|tram|metro\s+bus|busway|brt)\b/i;

const LINE_CODE = /\b\d{2,4}\s*\/\s*\d{2,4}\b/; // 910/950
const OPERATOR_CODE =
  /^(greyhound|flix(?:bus)?|amtrak|ans|bolt|megabus)\s+[a-z]{0,4}\s*\d+/i;

function normalize(s: string): string {
  return s
    .replace(/\s+/g, ' ')
    .replace(/[“”]/g, '"')
    .trim();
}

function originTokens(originCity: string): string[] {
  const base = originCity.toLowerCase().trim();
  const parts = base.split(/[\s,]+/).filter((p) => p.length > 2);
  const aliases = ORIGIN_ALIASES[base] ?? [];
  // first token (e.g. "Los" is too weak alone — prefer full city + aliases)
  return [base, ...aliases, ...parts.filter((p) => p.length > 3)];
}

function isOriginish(label: string, originCity: string): boolean {
  const t = label
    .toLowerCase()
    .replace(/[.,/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return originTokens(originCity).some((tok) => {
    if (tok.length < 2) return false;
    // Word-boundary match only — avoid "la" matching "Dallas"
    const re = new RegExp(
      `(^|\\s)${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$)`,
      'i',
    );
    return re.test(t) || t === tok;
  });
}

/**
 * True when the string reads like a place people go, not a transit product.
 */
export function looksLikePlace(raw: string | undefined | null): boolean {
  if (!raw) return false;
  const s = normalize(raw);
  if (s.length < 2 || s.length > 80) return false;

  // Pure codes / vehicle ids
  if (/^[\dA-Z]{1,6}$/i.test(s) && /\d/.test(s)) return false;
  if (LINE_CODE.test(s)) return false;
  if (OPERATOR_CODE.test(s)) return false;
  if (/^(line|route|bus|train|metro)\s*[\dA-Z]/i.test(s)) return false;
  if (/^(?:inbound|outbound|northbound|southbound|eastbound|westbound|not in service|no service)$/i.test(s)) {
    return false;
  }

  // "Metro J Line (Silver) 910/950", "Metro Local Line", "Metro Express Line"
  if (/^metro\b/i.test(s) && ROUTE_PRODUCT.test(s)) return false;
  if (ROUTE_PRODUCT.test(s) && !/[-–—>→]/.test(s)) {
    // Allow "Harbor Transit Center" style landmarks; reject "Local Line" alone
    if (/\b(line|route|local|express|rapid)\b/i.test(s) && !/\b(center|station|terminal|island|airport|pier|ferry|beach|park)\b/i.test(s)) {
      return false;
    }
  }

  // Needs at least one letter
  if (!/[a-zA-Z]/.test(s)) return false;

  // Too numeric-heavy (route codes with slashes)
  const digits = (s.match(/\d/g) || []).length;
  if (digits >= 4 && digits >= s.replace(/\s/g, '').length / 2) return false;

  return true;
}

/**
 * Split multi-stop route titles: "Los Angeles - Phoenix - Dallas"
 */
export function splitRouteEndpoints(raw: string): string[] {
  return normalize(raw)
    .split(/\s*[-–—>→/|]\s*/)
    .map((p) => p.trim())
    .filter(Boolean)
    // Drop pure codes between place names
    .filter((p) => !/^\d+[A-Z]?$/i.test(p));
}

/**
 * Pick the far end of an intercity-style route relative to the user's city.
 */
export function farEndFromRoute(
  longName: string | undefined,
  originCity: string,
): string | null {
  if (!longName) return null;
  const parts = splitRouteEndpoints(longName);
  if (parts.length < 2) {
    // Single blob — only keep if it is a real place, not a line product
    if (looksLikePlace(longName) && !isOriginish(longName, originCity)) {
      return tidyPlace(longName);
    }
    return null;
  }

  const notHere = parts.filter((p) => !isOriginish(p, originCity));
  // Prefer the last non-origin endpoint (typical GTFS "A - B - C" order)
  const pick = (notHere.length ? notHere : parts)[notHere.length ? notHere.length - 1 : parts.length - 1];
  if (!pick || !looksLikePlace(pick) || isOriginish(pick, originCity)) {
    // try any other non-origin place-like part
    for (let i = notHere.length - 1; i >= 0; i--) {
      const c = notHere[i]!;
      if (looksLikePlace(c) && !isOriginish(c, originCity)) return tidyPlace(c);
    }
    return null;
  }
  return tidyPlace(pick);
}

/** Light cleanup for board display (not shout-case — fantasyLine does that). */
export function tidyPlace(raw: string): string {
  let s = normalize(raw);
  // Drop trailing parenthetical product notes: "J Line (Silver)" already rejected;
  // keep "Sacramento (Amtrak)" → Sacramento
  s = s.replace(/\s*\((?:amtrak|greyhound|flix|bus|train|rail)[^)]*\)\s*$/i, '');
  // Collapse "Bay Area" style already fine
  // Title-ish if ALL CAPS station headsign
  if (s.length > 3 && s === s.toUpperCase() && /[A-Z]/.test(s)) {
    s = s
      .toLowerCase()
      .replace(/\b([a-z])/g, (m) => m.toUpperCase())
      .replace(/\b(Nb|Sb|Eb|Wb|Fs|Ns|Mb)\b/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  return s;
}

/**
 * Resolve a human destination for the escape board.
 * Returns null when we only have a connection/line label — caller should skip.
 */
export function resolveEscapeDestination(args: {
  headsign?: string | null;
  routeLongName?: string | null;
  routeShortName?: string | null;
  originCity: string;
}): string | null {
  const { originCity } = args;
  const head = args.headsign ? normalize(args.headsign) : '';
  const long = args.routeLongName ? normalize(args.routeLongName) : '';

  // 1) Headsign is usually the best place signal ("El Monte", "San Diego")
  if (head && looksLikePlace(head) && !isOriginish(head, originCity)) {
    // Headsign can still be multi-part
    if (/[-–—>→]/.test(head)) {
      return farEndFromRoute(head, originCity);
    }
    return tidyPlace(head);
  }

  // 2) Intercity route long names with separators
  if (long && /[-–—>→]/.test(long)) {
    const far = farEndFromRoute(long, originCity);
    if (far) return far;
  }

  // 3) Lone place-like long name (rare)
  if (long && looksLikePlace(long) && !isOriginish(long, originCity)) {
    return tidyPlace(long);
  }

  // Short name alone is almost never a place ("45", "J", "910")
  return null;
}
