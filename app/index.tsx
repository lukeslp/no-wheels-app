import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GetMeOutButton } from '@/components/home/GetMeOutButton';
import { HeroTagline } from '@/components/home/HeroTagline';
import { LeaveByPicker } from '@/components/home/LeaveByPicker';
import { ReturnByPicker } from '@/components/home/ReturnByPicker';
import { Text } from '@/components/ui/Text';
import { copy } from '@/lib/copy';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import type { LeaveBy, ReturnBy } from '@/types/escape';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [leaveBy, setLeaveBy] = useState<LeaveBy>('now');
  const [returnBy, setReturnBy] = useState<ReturnBy>('tonight');

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.xl }]}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing.xxxl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <HeroTagline />

        <View style={styles.panel}>
          <LeaveByPicker value={leaveBy} onChange={setLeaveBy} />
          <ReturnByPicker value={returnBy} onChange={setReturnBy} />
        </View>

        <View style={styles.ctaBlock}>
          <GetMeOutButton
            onPress={() =>
              router.push({
                pathname: '/results',
                params: { leaveBy, returnBy },
              })
            }
          />
          <Text variant="caption" dim style={styles.footnote}>
            Fixture prototype · Seattle only · {copy.fareDisclaimer}
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: spacing.screenX,
    gap: spacing.xxl,
  },
  panel: {
    gap: spacing.xl,
    backgroundColor: colors.bgElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  ctaBlock: {
    gap: spacing.md,
  },
  footnote: {
    textAlign: 'center',
    lineHeight: 18,
  },
});
