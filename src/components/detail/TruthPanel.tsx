import { StyleSheet, View } from 'react-native';
import { TruthLabelBadge } from '@/components/results/TruthLabelBadge';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';
import type { Escape, TruthLabel } from '@/types/escape';

const EXPLAIN: Record<TruthLabel, string> = {
  Live: 'Source data was current when this board loaded.',
  Scheduled: 'Based on the published schedule — not a live track.',
  Delayed: 'Running late. Recheck before you leave.',
  'Live departure': 'The boarding departure had a realtime estimate when checked.',
  'Scheduled departure': 'The boarding time comes from the published timetable.',
  'Scheduled arrival': 'The arrival is the downstream published stop-time.',
  'Projected arrival': 'The published arrival is shifted by the current departure delay.',
  Direct: 'This result stays on one scheduled trip with no changes.',
  'Seats unknown': 'We do not know if a seat is open.',
  'Check operator': 'Confirm with the carrier before you go.',
  'Fare available': 'A rough price exists; it is not a held ticket.',
};

type Props = {
  escape: Escape;
};

export function TruthPanel({ escape }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" muted style={styles.title}>
        WHAT THIS RESULT KNOWS
      </Text>
      <View style={styles.list}>
        {escape.truthLabels.map((label) => (
          <View key={label} style={styles.item}>
            <TruthLabelBadge label={label} />
            <Text variant="caption" muted style={styles.explain}>
              {EXPLAIN[label]}
            </Text>
          </View>
        ))}
      </View>
      {escape.notes ? (
        <Text variant="body" style={styles.notes}>
          {escape.notes}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgElevated,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  title: {
    letterSpacing: 1.2,
    fontWeight: '700',
  },
  list: {
    gap: spacing.md,
  },
  item: {
    gap: spacing.sm,
  },
  explain: {
    lineHeight: 18,
  },
  notes: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
});
