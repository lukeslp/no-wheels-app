import { StyleSheet, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { spacing } from '@/theme/spacing';
import type { LeaveBy } from '@/types/escape';

const OPTIONS: { value: LeaveBy; label: string }[] = [
  { value: 'now', label: 'Ready now' },
  { value: '30min', label: '30 min' },
  { value: '1hour', label: '1 hour' },
];

type Props = {
  value: LeaveBy;
  onChange: (value: LeaveBy) => void;
};

export function LeaveByPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" muted>
        I can leave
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
