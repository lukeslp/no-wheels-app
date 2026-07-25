import { StyleSheet, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { modeMeta } from '@/lib/modeMeta';
import type { Mode } from '@/types/escape';

type Props = {
  mode: Mode;
  size?: number;
};

export function ModeIcon({ mode, size = 22 }: Props) {
  const meta = modeMeta[mode];
  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: `${meta.color}22`,
          borderColor: `${meta.color}55`,
          width: size + 18,
          height: size + 18,
        },
      ]}
      accessibilityLabel={meta.label}
    >
      <Ionicons name={meta.icon} size={size} color={meta.color} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
