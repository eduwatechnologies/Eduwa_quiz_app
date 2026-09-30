import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconBadge, Screen, SectionTitle, SmallPill } from '@/components/AppUI';
import { useProgressSummary, useResults } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export default function ResultsScreen() {
  const colors = useColors();
  const { data, isPending, isError, refetch, isRefetching } = useResults({ limit: 20 });
  const { data: summary } = useProgressSummary();

  const items = data?.items ?? [];
  const overview = summary?.overview;
  const accuracy = overview?.accuracy ?? 0;
  const sessions = data?.count ?? 0;

  return (
    <Screen scroll>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: colors.foreground }]}>Your results</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>See your progress and keep improving.</Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.primary }]}>
        <View style={styles.summaryText}>
          <SmallPill label="OVERVIEW" color="rgba(255,255,255,0.18)" />
          <Text style={styles.summaryTitle}>
            {sessions ? 'You are building momentum.' : 'Your first result is waiting.'}
          </Text>
          <Text style={styles.summaryCaption}>
            {sessions
              ? `${sessions} practice session${sessions === 1 ? '' : 's'} completed`
              : 'Complete a quiz to see your performance here.'}
          </Text>
          {overview ? (
            <View style={styles.summaryStats}>
              <View>
                <Text style={styles.summaryStatValue}>{overview.questionsAnswered}</Text>
                <Text style={styles.summaryStatLabel}>Questions</Text>
              </View>
              <View>
                <Text style={styles.summaryStatValue}>{accuracy}%</Text>
                <Text style={styles.summaryStatLabel}>Accuracy</Text>
              </View>
              <View>
                <Text style={styles.summaryStatValue}>{overview.currentStreakDays}</Text>
                <Text style={styles.summaryStatLabel}>Day streak</Text>
              </View>
            </View>
          ) : null}
        </View>
        <View style={styles.trophy}><Feather name="trending-up" size={34} color="#FFFFFF" /></View>
      </View>

      <SectionTitle title="Recent practice" />
      {isPending ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="wifi-off" size={22} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>Could not load results</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Check your connection and try again.</Text>
          <Pressable onPress={() => refetch()} style={[styles.emptyAction, { backgroundColor: colors.primary }]}>
            <Text style={[styles.emptyActionText, { color: colors.primaryForeground }]}>Retry</Text>
          </Pressable>
        </View>
      ) : items.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <IconBadge icon="bar-chart-2" color={colors.primary} size={48} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No results yet</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Start a past-question quiz and your score will appear here.</Text>
          <Pressable onPress={() => router.push('/practice')}>
            <Text style={[styles.emptyActionText, { color: colors.primary }]}>Find a quiz <Feather name="arrow-right" size={13} /></Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.map((result) => (
            <Pressable
              key={result.id}
              onPress={() => router.push({ pathname: '/results/[attemptId]', params: { attemptId: result.id } })}
              style={({ pressed }) => [styles.resultRow, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.86 : 1 }]}
            >
              <IconBadge icon={result.mode === 'ai' ? 'zap' : 'book-open'} color={result.mode === 'ai' ? colors.orange : colors.primary} size={42} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.resultTitle, { color: colors.foreground }]}>{result.subjectName}</Text>
                <Text style={[styles.resultMeta, { color: colors.mutedForeground }]}>
                  {result.topic ?? 'Mixed topics'} · {result.questionsCount} questions
                </Text>
                <Text style={[styles.resultPercent, { color: colors.mutedForeground }]}>{result.percentage}% score</Text>
              </View>
              <View style={styles.scoreWrap}>
                <Text style={[styles.score, { color: result.percentage >= 50 ? colors.primary : colors.orange }]}>
                  {result.score}/{result.questionsCount}
                </Text>
                <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
              </View>
            </Pressable>
          ))}
          {isRefetching ? <ActivityIndicator color={colors.primary} style={{ marginTop: 8 }} /> : null}
        </View>
      )}

      {items.length > 0 ? (
        <Pressable
          onPress={() => router.push('/progress')}
          style={({ pressed }) => [styles.progressLink, { borderColor: colors.border, opacity: pressed ? 0.85 : 1 }]}
        >
          <Feather name="bar-chart-2" size={15} color={colors.primary} />
          <Text style={[styles.progressLinkText, { color: colors.primary }]}>View full progress</Text>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 24 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 27 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 5 },
  summaryCard: { borderRadius: 21, minHeight: 150, padding: 20, flexDirection: 'row', overflow: 'hidden', marginBottom: 25 },
  summaryText: { flex: 1, gap: 9 },
  summaryTitle: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 21, lineHeight: 26, maxWidth: 220 },
  summaryCaption: { color: 'rgba(255,255,255,0.76)', fontFamily: 'Inter_400Regular', fontSize: 12 },
  summaryStats: { flexDirection: 'row', gap: 18, marginTop: 4 },
  summaryStatValue: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 16 },
  summaryStatLabel: { color: 'rgba(255,255,255,0.72)', fontFamily: 'Inter_400Regular', fontSize: 9, marginTop: 2 },
  trophy: { width: 70, alignItems: 'center', justifyContent: 'center', opacity: 0.75 },
  emptyCard: { borderRadius: 18, borderWidth: 1, padding: 24, alignItems: 'center' },
  emptyTitle: { fontFamily: 'Inter_700Bold', fontSize: 16, marginTop: 14 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center', lineHeight: 18, marginTop: 6, maxWidth: 245 },
  emptyAction: { fontFamily: 'Inter_700Bold', fontSize: 12, marginTop: 16 },
  emptyActionText: { fontFamily: 'Inter_700Bold', fontSize: 12, marginTop: 16 },
  resultRow: { borderWidth: 1, borderRadius: 17, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  resultTitle: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  resultMeta: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 4 },
  resultPercent: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 2 },
  scoreWrap: { alignItems: 'flex-end', gap: 7 },
  score: { fontFamily: 'Inter_700Bold', fontSize: 14 },
  progressLink: { borderWidth: 1, borderRadius: 15, paddingVertical: 13, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 16 },
  progressLinkText: { flex: 1, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
});
