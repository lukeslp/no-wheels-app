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
            Board{' '}
            {escape.itinerary?.boardingStop ??
              escape.origin.stationOrTerminal ??
              escape.origin.city}
          </Text>
          {escape.itinerary?.accessMinutes != null ? (
            <Text variant="caption" muted>
              Allow about {escape.itinerary.accessMinutes} min estimated access;
              distance is straight-line, not walking directions
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.connectorRow}>
        <View style={styles.line} />
        <Text variant="caption" muted>
          {formatDuration(escape.durationMinutes)} direct · {escape.operator.name}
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
            {escape.itinerary?.alightingStop || escape.destination.stationOrTerminal
              ? ` · ${escape.itinerary?.alightingStop ?? escape.destination.stationOrTerminal}`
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
