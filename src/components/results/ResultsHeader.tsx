import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { leaveByLabel, returnByLabel } from '@/hooks/useEscapeQuery';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme/spacing';
import type { LeaveBy, ReturnBy } from '@/types/escape';

type Props = {
  leaveBy: LeaveBy;
  returnBy: ReturnBy;
  count: number;
  asOf: string;
};

export function ResultsHeader({ leaveBy, returnBy, count, asOf }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" accent style={styles.eyebrow}>
        {copy.originLabel.toUpperCase()}
      </Text>
      <Text variant="title">
        If you leave {leaveByLabel(leaveBy)}
        {returnBy === 'one-way' ? '' : `, back by ${returnByLabel(returnBy)}`}
      </Text>
      <Text variant="caption" muted>
        {count === 0
          ? 'No clean escapes in this window'
          : `${count} way${count === 1 ? '' : 's'} still open · ${copy.asOfPrefix} ${asOf}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  eyebrow: {
    letterSpacing: 1.5,
    fontWeight: '700',
  },
});
