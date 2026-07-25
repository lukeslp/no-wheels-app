import { StyleSheet, View } from 'react-native';
import { ModeIcon } from '@/components/results/ModeIcon';
import { Text } from '@/components/ui/Text';
import { modeMeta } from '@/lib/modeMeta';
import { spacing } from '@/theme/spacing';
import type { Escape } from '@/types/escape';

type Props = {
  escape: Escape;
};

export function EscapeHero({ escape }: Props) {
  const meta = modeMeta[escape.mode];

  return (
    <View style={styles.wrap}>
      <ModeIcon mode={escape.mode} size={28} />
      <View style={styles.text}>
        <Text variant="caption" style={{ color: meta.color, fontWeight: '700' }}>
          {meta.label.toUpperCase()}
        </Text>
        <Text variant="hero" style={styles.headline}>
          {escape.headline}
        </Text>
        <Text variant="body" muted>
          {escape.destination.city}
          {escape.destination.region ? `, ${escape.destination.region}` : ''}
          {escape.destination.stationOrTerminal
            ? ` · ${escape.destination.stationOrTerminal}`
            : ''}
        </Text>
        {escape.subline ? (
          <Text variant="caption" dim>
            {escape.subline}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: spacing.lg,
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    gap: spacing.sm,
  },
  headline: {
    fontSize: 30,
    lineHeight: 36,
  },
});
