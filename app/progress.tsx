import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Header, IconBadge, ProgressBar, Screen, SectionTitle, SmallPill } from '@/components/AppUI';
import { useProgressSummary, useSubjects, useTokenWallet } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export default function ProgressScreen() {
  const colors = useColors();
  const { data: summary, isPending: summaryLoading, isError: summaryError, refetch: refetchSummary } = useProgressSummary();
  const { data: subjects, isPending: subjectsLoading } = useSubjects();
  const { data: wallet } = useTokenWallet();

  const overview = summary?.overview;

  // Rank subjects by progress so the least-covered one drives the "next focus"
  // card. Server progress is preferred; the subjects list supplies colors/icons.
  const subjectRows = useMemo(() => {
    const bySubject = new Map((summary?.bySubject ?? []).map((entry) => [entry.subjectId, entry] as const));
    return (subjects ?? []).map((subject) => {
      const entry = bySubject.get(subject.id);
      const completed = entry?.completed ?? subject.progress?.completed ?? 0;
      const total = entry?.total ?? subject.progress?.total ?? 0;
      return {
        subject,
        completed,
        total,
        accuracy: entry?.accuracy ?? null,
        questionsAnswered: entry?.questionsAnswered ?? 0,
        ratio: total > 0 ? Math.min(completed / total, 1) : 0,
      };
    });
  }, [summary?.bySubject, subjects]);

  const focusSubject =
    subjectRows.length > 0
      ? [...subjectRows].sort((a, b) => a.ratio - b.ratio)[0]
      : null;

  const focusLabel = (() => {
    if (summary?.nextFocusSuggestion) {
      const name = subjectRows.find((row) => row.subject.id === summary.nextFocusSuggestion?.subjectId)?.subject.name;
      return name ?? summary.nextFocusSuggestion.reason;
    }
    const weakest = summary?.weakestTopics?.[0];
    if (weakest) {
      const name = subjectRows.find((row) => row.subject.id === weakest.subjectId)?.subject.name;
      return `${weakest.topic}${name ? ` in ${name}` : ''} (${weakest.accuracy}% accuracy)`;
    }
    if (focusSubject) return `${focusSubject.subject.name} (${Math.round(focusSubject.ratio * 100)}% covered)`;
    return 'complete a few practice sessions to unlock recommendations';
  })();

  return (
    <Screen scroll>
      <Header title="My progress" subtitle="A clear view of your preparation" onBack={() => router.back()} />

      <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
        <View style={styles.heroCopy}>
          <SmallPill label="JAMB 2026" color="rgba(255,255,255,0.18)" />
          <Text style={styles.heroTitle}>
            {overview && overview.sessionsCompleted > 0 ? 'You are building momentum.' : 'Your progress starts here.'}
          </Text>
          <Text style={styles.heroCaption}>
            {overview && overview.sessionsCompleted > 0
              ? `${overview.sessionsCompleted} practice session${overview.sessionsCompleted === 1 ? '' : 's'} completed`
              : 'Complete a quiz to see your personal performance.'}
          </Text>
        </View>
        <View style={[styles.heroIcon, { backgroundColor: 'rgba(255,255,255,0.14)' }]}>
          <Feather name="trending-up" size={28} color={colors.primaryForeground} />
        </View>
      </View>

      <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {summaryLoading && !overview ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <>
            <Stat value={`${overview?.questionsAnswered ?? 0}`} label="Questions" color={colors.primary} colors={colors} />
            <Stat value={overview?.accuracy ? `${overview.accuracy}%` : '—'} label="Accuracy" color={colors.blue} colors={colors} />
            <Stat value={`${overview?.currentStreakDays ?? 0} days`} label="Streak" color={colors.orange} colors={colors} />
          </>
        )}
      </View>

      {overview ? (
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Stat value={`${overview.longestStreakDays}`} label="Longest streak" color={colors.accent} colors={colors} />
          <Stat value={`${wallet?.remaining.toLocaleString() ?? 0}`} label="AI tokens" color={colors.teal} colors={colors} />
          <Stat value={`${subjectRows.filter((row) => row.ratio >= 1).length}`} label="Subjects done" color={colors.success} colors={colors} />
        </View>
      ) : null}

      {summaryError ? (
        <Pressable onPress={() => refetchSummary()} style={[styles.retryCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="wifi-off" size={17} color={colors.mutedForeground} />
          <Text style={[styles.retryText, { color: colors.mutedForeground }]}>Could not load your analytics. Tap to retry.</Text>
        </Pressable>
      ) : null}

      <SectionTitle title="Subject progress" />
      {subjectsLoading ? (
        <View style={[styles.subjectCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.skeletonRow, { backgroundColor: colors.secondary }]} />
          ))}
        </View>
      ) : subjectRows.length === 0 ? (
        <View style={[styles.subjectCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No subjects available yet.</Text>
        </View>
      ) : (
        <View style={[styles.subjectCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {subjectRows.map(({ subject, completed, total, accuracy, ratio }) => (
            <Pressable key={subject.id} onPress={() => router.push({ pathname: '/subject/[subject]', params: { subject: subject.id } })} style={styles.subjectRow}>
              <IconBadge icon={subject.icon} color={subject.color} size={36} />
              <View style={styles.subjectCopy}>
                <View style={styles.subjectHeading}>
                  <Text style={[styles.subjectName, { color: colors.foreground }]}>{subject.name}</Text>
                  <Text style={[styles.subjectCount, { color: colors.mutedForeground }]}>
                    {completed}/{total}{accuracy !== null ? ` · ${accuracy}%` : ''}
                  </Text>
                </View>
                <ProgressBar progress={ratio} color={subject.color} />
              </View>
              <Feather name="chevron-right" size={15} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>
      )}

      {summary?.weeklyPerformance?.length ? (
        <>
          <SectionTitle title="This week" />
          <View style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {summary.weeklyPerformance.map((entry) => {
              const ratio = entry.total > 0 ? Math.min(entry.correct / entry.total, 1) : 0;
              return (
                <View key={entry.day} style={styles.weekRow}>
                  <Text style={[styles.weekDay, { color: colors.mutedForeground }]}>{entry.day}</Text>
                  <View style={[styles.weekTrack, { backgroundColor: colors.secondary }]}>
                    <View style={[styles.weekFill, { backgroundColor: colors.primary, width: `${ratio * 100}%` }]} />
                  </View>
                  <Text style={[styles.weekCount, { color: colors.foreground }]}>{entry.correct}/{entry.total}</Text>
                </View>
              );
            })}
          </View>
        </>
      ) : null}

      <View style={[styles.focusCard, { backgroundColor: colors.accent, borderColor: colors.accent }]}>
        <View style={[styles.focusIcon, { backgroundColor: colors.accentForeground }]}>
          <Feather name="target" size={16} color={colors.accent} />
        </View>
        <View style={styles.focusCopy}>
          <Text style={[styles.focusTitle, { color: colors.accentForeground }]}>Next focus</Text>
          <Text style={[styles.focusText, { color: colors.accentForeground }]}>
            {summary?.nextFocusSuggestion?.reason
              ? `${focusLabel}. ${summary.nextFocusSuggestion.reason}`
              : `Spend a little more time on ${focusLabel}. It has the most room to grow.`}
          </Text>
        </View>
      </View>
    </Screen>
  );
}

function Stat({ value, label, color, colors }: { value: string; label: string; color: string; colors: ReturnType<typeof useColors> }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heroCard: { borderRadius: 21, minHeight: 145, padding: 20, flexDirection: 'row', overflow: 'hidden', marginBottom: 12 },
  heroCopy: { flex: 1, gap: 9 },
  heroTitle: { fontFamily: 'Inter_700Bold', fontSize: 20, lineHeight: 25, maxWidth: 230 },
  heroCaption: { fontFamily: 'Inter_400Regular', fontSize: 11, opacity: 0.78 },
  heroIcon: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  statsCard: { borderWidth: 1, borderRadius: 19, paddingVertical: 17, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-around' },
  stat: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 10 },
  retryCard: { borderWidth: 1, borderRadius: 15, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 20 },
  retryText: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 11 },
  subjectCard: { borderWidth: 1, borderRadius: 19, padding: 13, gap: 17, marginBottom: 22 },
  subjectRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  subjectCopy: { flex: 1, gap: 8 },
  subjectHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  subjectName: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  subjectCount: { fontFamily: 'Inter_400Regular', fontSize: 10 },
  skeletonRow: { height: 36, borderRadius: 10 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center', paddingVertical: 12 },
  weekCard: { borderWidth: 1, borderRadius: 19, padding: 14, gap: 11, marginBottom: 22 },
  weekRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  weekDay: { width: 34, fontFamily: 'Inter_500Medium', fontSize: 10 },
  weekTrack: { flex: 1, height: 7, borderRadius: 4, overflow: 'hidden' },
  weekFill: { height: '100%', borderRadius: 4 },
  weekCount: { width: 38, textAlign: 'right', fontFamily: 'Inter_700Bold', fontSize: 11 },
  focusCard: { borderWidth: 1, borderRadius: 18, padding: 14, flexDirection: 'row', gap: 10 },
  focusIcon: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  focusCopy: { flex: 1, gap: 4 },
  focusTitle: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  focusText: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 15 },
});
