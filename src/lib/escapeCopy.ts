import type { Escape, Mode } from '@/types/escape';

const MODE_BY: Record<Mode, string> = {
  flight: 'plane',
  train: 'train',
  bus: 'bus',
  ferry: 'ferry',
  bike: 'bike',
};

/** "DALLAS" for the fantasy line */
export function placeShout(city: string): string {
  const cleaned = city
    .replace(/\s*\(.*?\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 'SOMEWHERE';
  return cleaned.toUpperCase();
}

export function formatArrivalClock(
  iso: string,
  timeZone = 'America/Los_Angeles',
): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  });
}

/**
 * Artsy fantasy line:
 * You could be in DALLAS by bus by 6:40 AM
 */
export function fantasyLine(
  escape: Pick<
    Escape,
    'destination' | 'mode' | 'arrivesAt' | 'origin' | 'source'
  >,
): string {
  const place = placeShout(escape.destination.city);
  const byMode = MODE_BY[escape.mode];
  const tz = escape.origin.timezone || 'America/Los_Angeles';
  const when = formatArrivalClock(escape.arrivesAt, tz);

  if (escape.source === 'live' && escape.mode === 'flight') {
    // OpenSky cards are often already airborne
    return `You could have been in ${place} by ${byMode} · wheels turning`;
  }

  if (escape.mode === 'bike') {
    // Micromobility is availability-now, not a clocked arrival
    return `You could roll from ${place} by ${byMode} · leave now`;
  }

  return `You could be in ${place} by ${byMode} by ${when}`;
}

/** Shorter supporting line under the fantasy */
export function fantasySubline(escape: Escape): string {
  const parts: string[] = [];
  if (escape.operator.name) parts.push(escape.operator.name);
  if (escape.subline) {
    // avoid duplicating operator if already in subline
    const s = escape.subline;
    if (!parts.some((p) => s.includes(p))) parts.push(s);
    else if (parts.length === 1) {
      // subline may already include operator — use as-is
      return s;
    }
  }
  if (parts.length === 0 && escape.subline) return escape.subline;
  if (escape.subline && parts.length === 1) {
    return `${parts[0]} · ${escape.subline}`;
  }
  return parts.join(' · ') || escape.subline || '';
}
