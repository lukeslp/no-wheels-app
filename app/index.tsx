import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CityPicker } from '@/components/home/CityPicker';
import { GetMeOutButton } from '@/components/home/GetMeOutButton';
import { HeroTagline } from '@/components/home/HeroTagline';
import { LeaveByPicker } from '@/components/home/LeaveByPicker';
import { Text } from '@/components/ui/Text';
import { hasTransitlandKey } from '@/data/providers/transitland';
import { useUserLocation } from '@/hooks/useUserLocation';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';
import { useState } from 'react';
import type { LeaveBy } from '@/types/escape';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const location = useUserLocation();
  const [leaveBy, setLeaveBy] = useState<LeaveBy>('now');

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
          <View style={styles.locationRow}>
            <Text variant="caption" muted style={styles.locationStatus}>
              {location.locating ? 'Finding you…' : location.status}
            </Text>
            <Pressable
              onPress={location.refresh}
              accessibilityRole="button"
              accessibilityLabel="Use my location"
              hitSlop={8}
            >
              <Text variant="caption" accent>
                Use my location
              </Text>
            </Pressable>
          </View>

          <CityPicker
            value={location.cityId}
            onChange={location.setManualCityId}
          />
          <LeaveByPicker value={leaveBy} onChange={setLeaveBy} />
        </View>

        <View style={styles.ctaBlock}>
          <GetMeOutButton
            onPress={() =>
              router.push({
                pathname: '/results',
                params: {
                  leaveBy,
                  returnBy: 'one-way',
                  cityId: location.cityId,
                  ...(location.coords
                    ? {
                        userLat: String(location.coords.lat),
                        userLon: String(location.coords.lon),
                      }
                    : {}),
                },
              })
            }
          />
          <Text variant="caption" dim style={styles.footnote}>
            Finds direct ground trips from nearby stops. Published arrivals,
            estimated straight-line access, no transfer or return claim
            {hasTransitlandKey()
              ? ' · Transitland'
              : ' · missing Transitland key'}
          </Text>
          <Pressable
            onPress={() => Linking.openURL('https://www.transit.land/terms')}
            accessibilityRole="link"
            accessibilityLabel="Transitland data attribution and terms"
          >
            <Text variant="caption" accent style={styles.attribution}>
              Transit data attribution
            </Text>
          </Pressable>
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
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  panel: {
    gap: spacing.xl,
    backgroundColor: colors.bgElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  locationStatus: {
    flex: 1,
  },
  ctaBlock: {
    gap: spacing.md,
  },
  footnote: {
    textAlign: 'center',
    lineHeight: 18,
  },
  attribution: {
    textAlign: 'center',
  },
});
