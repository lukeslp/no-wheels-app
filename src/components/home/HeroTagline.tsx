import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { copy } from '@/lib/copy';
import { spacing } from '@/theme/spacing';

export function HeroTagline() {
  return (
    <View style={styles.wrap}>
      <Text variant="caption" accent style={styles.eyebrow}>
        NO WHEELS
      </Text>
      <Text variant="hero" style={styles.tagline}>
        {copy.tagline}
      </Text>
      <Text variant="body" muted style={styles.question}>
        {copy.question}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.md,
  },
  eyebrow: {
    letterSpacing: 2,
    fontWeight: '700',
  },
  tagline: {
    maxWidth: 320,
  },
  question: {
    maxWidth: 320,
    lineHeight: 24,
  },
});
