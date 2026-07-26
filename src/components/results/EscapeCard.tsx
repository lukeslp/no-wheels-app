import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { ModeIcon } from '@/components/results/ModeIcon';
import { TruthLabelBadge } from '@/components/results/TruthLabelBadge';
import { fantasyLine, fantasySubline } from '@/lib/escapeCopy';
import { formatClock, formatDuration, formatFare } from '@/lib/formatTime';
import { modeMeta } from '@/lib/modeMeta';
import { spacing } from '@/theme/spacing';
import type { Escape } from '@/types/escape';

type Props = {
  escape: Escape;
  onPress: () => void;
};

export function EscapeCard({ escape, onPress }: Props) {
  const meta = modeMeta[escape.mode];
  const line = fantasyLine(escape);
  const support = fantasySubline(escape);
  const fareText = escape.fare
    ? escape.fare.label ?? `~${formatFare(escape.fare.amount)}`
    : undefined;
  const tz = escape.origin.timezone;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${line}. Departs ${formatClock(escape.departsAt)}.`}
    >
      <View style={styles.top}>
        <ModeIcon mode={escape.mode} />
        <View style={styles.main}>
          <Text variant="caption" style={{ color: meta.color, fontWeight: '700' }}>
            {meta.label.toUpperCase()}
            {escape.source === 'live' ? ' · LIVE' : ''}
          </Text>
          <Text variant="title" style={styles.fantasy}>
            {line}
          </Text>
          {support ? (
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
            {formatClockWithZone(escape.departsAt, tz)}
          </Text>
          <Text variant="caption" dim>
            leave
          </Text>
        </View>
        <Text variant="caption" dim>
          {formatDuration(escape.durationMinutes)}
        </Text>
        <View style={styles.arrive}>
          <Text variant="mono">
            {formatClockWithZone(escape.arrivesAt, tz)}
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

function formatClockWithZone(iso: string, timeZone?: string): string {
  return new Date(iso).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: timeZone || undefined,
  });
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
