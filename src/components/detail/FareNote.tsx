import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { copy } from '@/lib/copy';
import { formatFare } from '@/lib/formatTime';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';
import type { Fare } from '@/types/escape';

type Props = {
  fare: Fare;
};

export function FareNote({ fare }: Props) {
  const label = fare.label ?? `~${formatFare(fare.amount, fare.currency)}`;

  return (
    <View style={styles.wrap}>
      <Text variant="title" accent>
        {label}
      </Text>
      <Text variant="caption" muted>
        {copy.fareDisclaimer}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.accentSoft,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: `${colors.accent}55`,
    padding: spacing.lg,
    gap: spacing.sm,
  },
});
