import { ScrollView, StyleSheet, View } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { Text } from '@/components/ui/Text';
import { CITIES } from '@/data/cities';
import { spacing } from '@/theme/spacing';

type Props = {
  value: string;
  onChange: (cityId: string) => void;
};

export function CityPicker({ value, onChange }: Props) {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" muted>
        Leaving from
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {CITIES.map((city) => (
          <Chip
            key={city.id}
            label={city.shortLabel}
            selected={value === city.id}
            onPress={() => onChange(city.id)}
          />
        ))}
      </ScrollView>
      <Text variant="caption" dim>
        {CITIES.find((c) => c.id === value)?.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: 2,
  },
});
