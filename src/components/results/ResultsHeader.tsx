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
  cityLabel?: string;
  loadingLive?: boolean;
};

export function ResultsHeader({
  leaveBy,
  returnBy,
  count,
  asOf,
  cityLabel,
  loadingLive,
}: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" accent style={styles.eyebrow}>
        {(cityLabel ? `FROM ${cityLabel}` : copy.originLabel).toUpperCase()}
      </Text>
      <Text variant="title">
        Leaving {leaveByLabel(leaveBy)}
        {returnBy === 'one-way' ? '' : ` · back by ${returnByLabel(returnBy)}`}
      </Text>
      <Text variant="caption" muted>
        {loadingLive
          ? 'Pulling live schedules…'
          : count === 0
            ? 'No live escapes in this window'
            : `${count} live way${count === 1 ? '' : 's'} · ${copy.asOfPrefix} ${asOf}`}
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
