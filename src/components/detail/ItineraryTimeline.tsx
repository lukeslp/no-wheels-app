import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { formatClock, formatDuration } from '@/lib/formatTime';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';
import type { Escape } from '@/types/escape';

type Props = {
  escape: Escape;
};

export function ItineraryTimeline({ escape }: Props) {
  const timeZone = escape.origin.timezone;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <View style={styles.dot} />
        <View style={styles.content}>
          <Text variant="mono">
            {formatClock(escape.departsAt, timeZone)}
          </Text>
          <Text variant="body">
            Leave {escape.origin.city}
            {escape.origin.code ? ` (${escape.origin.code})` : ''}
          </Text>
        </View>
      </View>

      <View style={styles.connectorRow}>
        <View style={styles.line} />
        <Text variant="caption" muted>
          {formatDuration(escape.durationMinutes)} · {escape.operator.name}
        </Text>
      </View>

      <View style={styles.row}>
        <View style={[styles.dot, styles.dotArrive]} />
        <View style={styles.content}>
          <Text variant="mono">
            {formatClock(escape.arrivesAt, timeZone)}
          </Text>
          <Text variant="body">
            Arrive {escape.destination.city}
            {escape.destination.stationOrTerminal
              ? ` · ${escape.destination.stationOrTerminal}`
              : ''}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgCard,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.accent,
    marginTop: 5,
  },
  dotArrive: {
    backgroundColor: colors.glow,
  },
  connectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingLeft: 4,
  },
  line: {
    width: 2,
    height: 28,
    backgroundColor: colors.border,
    marginLeft: 3,
  },
});
