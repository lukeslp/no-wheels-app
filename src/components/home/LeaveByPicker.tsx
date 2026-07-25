import { StyleSheet, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/theme/spacing';
import type { LeaveBy } from '@/types/escape';

const OPTIONS: { value: LeaveBy; label: string }[] = [
  { value: 'now', label: 'Now' },
  { value: '4hours', label: '4 hours' },
  { value: '8hours', label: '8 hours' },
  { value: 'tomorrow', label: 'Tomorrow' },
];

type Props = {
  value: LeaveBy;
  onChange: (value: LeaveBy) => void;
};

export function LeaveByPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" muted>
        When can you leave?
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
