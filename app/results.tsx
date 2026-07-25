import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyResults } from '@/components/results/EmptyResults';
import { EscapeCard } from '@/components/results/EscapeCard';
import { ResultsHeader } from '@/components/results/ResultsHeader';
import { useEscapeQuery } from '@/hooks/useEscapeQuery';
import { colors } from '@/theme/colors';
import { spacing } from '@/theme/spacing';

export default function ResultsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ leaveBy?: string; returnBy?: string }>();
  const { query, results, generatedAt } = useEscapeQuery(params);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: insets.bottom + spacing.xxl },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ResultsHeader
        leaveBy={query.leaveBy}
        returnBy={query.returnBy}
        count={results.length}
        asOf={generatedAt}
      />

      {results.length === 0 ? (
        <EmptyResults
          onLoosen={() =>
            router.replace({
              pathname: '/results',
              params: { leaveBy: '1hour', returnBy: 'one-way' },
            })
          }
        />
      ) : (
        <View style={styles.list}>
          {results.map((escape) => (
            <EscapeCard
              key={escape.id}
              escape={escape}
              onPress={() =>
                router.push({
                  pathname: '/escape/[id]',
                  params: { id: escape.id },
                })
              }
            />
          ))}
        </View>
      )}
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
  },
  list: {
    gap: spacing.md,
  },
});
