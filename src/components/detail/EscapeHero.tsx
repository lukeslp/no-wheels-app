import { StyleSheet, View } from 'react-native';
import { ModeIcon } from '@/components/results/ModeIcon';
import { Text } from '@/components/ui/Text';
import { fantasyLine, fantasySubline } from '@/lib/escapeCopy';
import { modeMeta } from '@/lib/modeMeta';
import { spacing } from '@/theme/spacing';
import type { Escape } from '@/types/escape';

type Props = {
  escape: Escape;
};

export function EscapeHero({ escape }: Props) {
  const meta = modeMeta[escape.mode];
  const line = fantasyLine(escape);
  const support = fantasySubline(escape);

  return (
    <View style={styles.wrap}>
      <ModeIcon mode={escape.mode} size={28} />
      <View style={styles.text}>
        <Text variant="caption" style={{ color: meta.color, fontWeight: '700' }}>
          {meta.label.toUpperCase()}
          {escape.source === 'live' ? ' · LIVE' : ''}
        </Text>
        <Text variant="hero" style={styles.headline}>
          {line}
        </Text>
        {support ? (
          <Text variant="body" muted>
            {support}
          </Text>
        ) : null}
        <Text variant="caption" dim>
          {escape.destination.city}
          {escape.destination.region ? `, ${escape.destination.region}` : ''}
          {escape.destination.stationOrTerminal
            ? ` · ${escape.destination.stationOrTerminal}`
            : ''}
        </Text>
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
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.4,
  },
});
