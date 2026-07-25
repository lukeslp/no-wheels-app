import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { copy } from '@/lib/copy';
import { colors } from '@/theme/colors';
import { radii, spacing } from '@/theme/spacing';

type Props = {
  onLoosen: () => void;
};

export function EmptyResults({ onLoosen }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="title">{copy.emptyTitle}</Text>
      <Text variant="body" muted style={styles.body}>
        {copy.emptyBody}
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
