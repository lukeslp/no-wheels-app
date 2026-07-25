import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';

type Props = {
  onLoosen: () => void;
  message?: string;
};

export function EmptyResults({ onLoosen, message }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="title">Nothing live in this window</Text>
      <Text variant="body" muted style={styles.body}>
        {message ??
          'No live departures matched. Try “Tomorrow”, one-way, or another city.'}
      </Text>
      <Button label="Widen the window" variant="outline" onPress={onLoosen} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.bgElevated,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  body: {
    marginBottom: spacing.sm,
  },
});
