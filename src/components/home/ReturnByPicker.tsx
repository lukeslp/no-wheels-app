import { StyleSheet, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/theme/spacing';
import type { ReturnBy } from '@/types/escape';

const OPTIONS: { value: ReturnBy; label: string }[] = [
  { value: 'tonight', label: 'Tonight' },
  { value: 'tomorrow', label: 'Tomorrow' },
  { value: 'weekend', label: 'Weekend' },
  { value: 'one-way', label: 'One-way' },
];

type Props = {
  value: ReturnBy;
  onChange: (value: ReturnBy) => void;
};

export function ReturnByPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" muted>
        Back by
      </Text>
      <View style={styles.row}>
        {OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={value === option.value}
            onPress={() => onChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
