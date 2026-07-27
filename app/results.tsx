import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyResults } from '@/components/results/EmptyResults';
import { EscapeCard } from '@/components/results/EscapeCard';
import { ResultsHeader } from '@/components/results/ResultsHeader';
import { Text } from '@/components/ui/Text';
import { useEscapeQuery } from '@/hooks/useEscapeQuery';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    leaveBy?: string;
    returnBy?: string;
    cityId?: string;
    userLat?: string;
    userLon?: string;
  }>();
  const {
    query,
    results,
    generatedAt,
    cityLabel,
    loading,
    warning,
    error,
    refresh,
  } = useEscapeQuery(params);

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + spacing.xxl },
      ]}
      data={loading ? [] : results}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View>
          <ResultsHeader
            leaveBy={query.leaveBy}
            count={results.length}
            asOf={generatedAt}
            cityLabel={cityLabel}
            loadingLive={loading}
          />

          {loading ? (
            <View style={styles.loading}>
              <ActivityIndicator color={colors.accent} size="small" />
              <Text variant="caption" muted>
                Building direct itineraries…
              </Text>
            </View>
          ) : null}

          {!loading && query.returnBy !== 'one-way' ? (
            <View style={styles.notice}>
              <Text variant="caption" accent>
                OUTBOUND ONLY
              </Text>
              <Text variant="caption" muted>
                A return by {query.returnBy} was requested, but return journeys
                are not verified yet.
              </Text>
            </View>
          ) : null}

          {warning && !loading ? (
            <View style={styles.warning} accessibilityRole="alert">
              <Text variant="caption" accent>
                PARTIAL LIVE RESULTS
              </Text>
              <Text variant="caption" muted>
                {warning}
              </Text>
            </View>
          ) : null}

          {error && !loading && results.length > 0 ? (
            <Text variant="caption" style={styles.error}>
              {error}
            </Text>
          ) : null}

          {!loading && results.length === 0 ? (
            <EmptyResults
              message={error}
              onLoosen={() =>
                router.replace({
                  pathname: '/results',
                  params: {
                    leaveBy: 'tomorrow',
                    returnBy: 'one-way',
                    cityId: query.cityId,
                    ...(query.userLat != null && query.userLon != null
                      ? {
                          userLat: String(query.userLat),
                          userLon: String(query.userLon),
                        }
                      : {}),
                  },
                })
              }
            />
          ) : null}
        </View>
      }
      renderItem={({ item: escape }) => (
        <View style={styles.cardWrap}>
          <EscapeCard
            escape={escape}
            onPress={() =>
              router.push({
                pathname: '/escape/[id]',
                params: { id: escape.id },
              })
            }
          />
        </View>
      )}
      ListFooterComponent={
        <Pressable
          onPress={refresh}
          style={styles.refresh}
          accessibilityRole="button"
          disabled={loading}
        >
          <Text variant="caption" accent>
            {loading ? 'Loading…' : 'Refresh board'}
          </Text>
        </Pressable>
      }
    />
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
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  cardWrap: {
    marginBottom: spacing.md,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  error: {
    color: colors.textMuted,
    marginBottom: spacing.md,
  },
  notice: {
    backgroundColor: colors.accentSoft,
    borderColor: `${colors.accent}55`,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  warning: {
    backgroundColor: colors.glowSoft,
    borderColor: `${colors.glow}55`,
    borderWidth: 1,
    borderRadius: 12,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  refresh: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
});
