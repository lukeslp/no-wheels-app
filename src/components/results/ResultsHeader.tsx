import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { leaveByLabel } from '@/hooks/useEscapeQuery';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme/spacing';
import type { LeaveBy } from '@/types/escape';

type Props = {
  leaveBy: LeaveBy;
  count: number;
  asOf: string;
  cityLabel?: string;
  loadingLive?: boolean;
};

export function ResultsHeader({
  leaveBy,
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
      <Text variant="title" accessibilityRole="header">
        Cities you can reach on one ride
      </Text>
      <Text variant="caption" muted>
        {loadingLive
          ? 'Following departures to their real downstream stops…'
          : count === 0
            ? `No verified direct destinations leaving ${leaveByLabel(leaveBy)}`
            : `${count} destination${count === 1 ? '' : 's'} · departing ${leaveByLabel(leaveBy)} · ${copy.asOfPrefix} ${asOf}`}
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
