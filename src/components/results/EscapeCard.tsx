import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { ModeIcon } from '@/components/results/ModeIcon';
import { TruthLabelBadge } from '@/components/results/TruthLabelBadge';
import { fantasySubline } from '@/lib/escapeCopy';
import { formatClock, formatDuration, formatFare } from '@/lib/formatTime';
import { formatStraightLineMeters } from '@/lib/geo';
import { modeMeta } from '@/lib/modeMeta';
import { spacing } from '@/theme/spacing';
import type { Escape } from '@/types/escape';

type Props = {
  escape: Escape;
  onPress: () => void;
};

export function EscapeCard({ escape, onPress }: Props) {
  const meta = modeMeta[escape.mode];
  const support = fantasySubline(escape);
  const fareText = escape.fare
    ? escape.fare.label ?? `~${formatFare(escape.fare.amount)}`
    : undefined;
  const tz = escape.origin.timezone;
  const totalMinutes = Math.max(
    0,
    Math.round((new Date(escape.arrivesAt).getTime() - Date.now()) / 60_000),
  );
  const arrivalConfidence = escape.itinerary?.arrivalConfidence ?? 'scheduled';
  const accessSummary =
    escape.itinerary?.accessMeters != null
      ? formatStraightLineMeters(escape.itinerary.accessMeters)
      : 'access distance unknown';

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${escape.destination.city}, ${escape.destination.region ?? ''}. Arrive in ${formatDuration(totalMinutes)} at ${formatClock(escape.arrivesAt, tz)}. Direct ${formatDuration(escape.durationMinutes)} ${meta.label} with ${escape.operator.name}${escape.itinerary?.routeLabel ? `, route ${escape.itinerary.routeLabel}` : ''}. Board at ${escape.itinerary?.boardingStop ?? escape.origin.city} at ${formatClock(escape.departsAt, tz)}; ${accessSummary}. ${arrivalConfidence} arrival.`}
    >
      <View style={styles.top}>
        <ModeIcon mode={escape.mode} />
        <View style={styles.main}>
          <Text variant="caption" style={{ color: meta.color, fontWeight: '700' }}>
            {meta.label.toUpperCase()}
            {' · DIRECT'}
          </Text>
          <Text variant="title" style={styles.fantasy} accessibilityRole="header">
            {escape.destination.city}
            {escape.destination.region ? `, ${escape.destination.region}` : ''}
          </Text>
          <Text variant="body" accent style={styles.arrivalAnswer}>
            Arrive {formatClock(escape.arrivesAt, tz)} · in{' '}
            {formatDuration(totalMinutes)}
          </Text>
          {escape.itinerary ? (
            <>
              <Text variant="caption" muted numberOfLines={1}>
                {[escape.operator.name, escape.itinerary.routeLabel]
                  .filter(Boolean)
                  .join(' · ')}
              </Text>
              <Text variant="caption" muted numberOfLines={2}>
                Board at {escape.itinerary.boardingStop}
                {escape.itinerary.accessMeters != null
                  ? ` · ${formatStraightLineMeters(escape.itinerary.accessMeters)}`
                  : ''}
              </Text>
            </>
          ) : support ? (
            <Text variant="caption" muted numberOfLines={2}>
              {support}
            </Text>
          ) : null}
        </View>
        {fareText ? (
          <Text variant="body" accent style={styles.fare}>
            {fareText}
          </Text>
        ) : null}
      </View>

      <View style={styles.times}>
        <View>
          <Text variant="mono">
            {formatClock(escape.departsAt, tz)}
          </Text>
          <Text variant="caption" dim>
            board
          </Text>
        </View>
        <Text variant="caption" dim>
          {formatDuration(escape.durationMinutes)} direct
        </Text>
        <View style={styles.arrive}>
          <Text variant="mono">
            {formatClock(escape.arrivesAt, tz)}
          </Text>
          <Text variant="caption" dim>
            there by
          </Text>
        </View>
      </View>

      <View style={styles.badges}>
        {escape.truthLabels.map((label) => (
          <TruthLabelBadge key={label} label={label} />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  main: {
    flex: 1,
    gap: 4,
  },
  fantasy: {
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  arrivalAnswer: {
    fontWeight: '700',
  },
  fare: {
    fontWeight: '700',
  },
  times: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  arrive: {
    alignItems: 'flex-end',
  },
  badges: {
    marginTop: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
