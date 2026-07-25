import { StyleSheet, View } from 'react-native';
import { Card } from '@/components/ui/Card';
import { Text } from '@/components/ui/Text';
import { ModeIcon } from '@/components/results/ModeIcon';
import { TruthLabelBadge } from '@/components/results/TruthLabelBadge';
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
  const fareText = escape.fare
    ? escape.fare.label ?? `~${formatFare(escape.fare.amount)}`
    : undefined;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${escape.headline}. ${meta.label} to ${escape.destination.city}. Departs ${formatClock(escape.departsAt)}.`}
    >
      <View style={styles.top}>
        <ModeIcon mode={escape.mode} />
        <View style={styles.main}>
          <Text variant="title">{escape.headline}</Text>
          <Text variant="caption" muted>
            {escape.destination.city}
            {escape.destination.region ? `, ${escape.destination.region}` : ''}
            {' · '}
            {meta.label}
            {escape.source === 'live' ? ' · Live' : ''}
          </Text>
        </View>
        {fareText ? (
          <Text variant="body" accent style={styles.fare}>
            {fareText}
          </Text>
        ) : null}
      </View>

      <View style={styles.times}>
        <View>
          <Text variant="mono">{formatClock(escape.departsAt)}</Text>
          <Text variant="caption" dim>
            leave
          </Text>
        </View>
        <Text variant="caption" dim>
          {formatDuration(escape.durationMinutes)}
        </Text>
        <View style={styles.arrive}>
          <Text variant="mono">{formatClock(escape.arrivesAt)}</Text>
          <Text variant="caption" dim>
            arrive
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
