import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EscapeHero } from '@/components/detail/EscapeHero';
import { FareNote } from '@/components/detail/FareNote';
import { ItineraryTimeline } from '@/components/detail/ItineraryTimeline';
import { OperatorCta } from '@/components/detail/OperatorCta';
import { TruthPanel } from '@/components/detail/TruthPanel';
import { Button } from '@/components/ui/Button';
import { Text } from '@/components/ui/Text';
import { findEscape } from '@/data/repository';
import { copy } from '@/lib/copy';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function EscapeDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const escape = findEscape(Array.isArray(id) ? id[0] : id);

  if (!escape) {
    return (
      <View
        style={[
          styles.screen,
          styles.missing,
          { paddingBottom: insets.bottom + spacing.xl },
        ]}
      >
        <Text variant="title">{copy.missingTitle}</Text>
        <Text variant="body" muted>
          {copy.missingBody}
        </Text>
        <Button label="Back to home" onPress={() => router.replace('/')} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + spacing.xxl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      {escape.source === 'live' ? (
        <Text variant="caption" accent style={styles.liveTag}>
          LIVE TRACK
        </Text>
      ) : null}
      <EscapeHero escape={escape} />
      <ItineraryTimeline escape={escape} />
      <TruthPanel escape={escape} />
      {escape.fare ? <FareNote fare={escape.fare} /> : null}
      <OperatorCta
        operatorName={escape.operator.name}
        url={escape.operator.url}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.lg,
    gap: spacing.lg,
  },
  missing: {
    paddingHorizontal: spacing.screenX,
    paddingTop: spacing.xxl,
    gap: spacing.md,
    justifyContent: 'center',
  },
  liveTag: {
    letterSpacing: 1.5,
    fontWeight: '700',
  },
});
