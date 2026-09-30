import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconBadge, Screen, SectionTitle } from '@/components/AppUI';
import { useSubjectProgress, useSubjects } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export default function PracticeScreen() {
  const colors = useColors();
  const { data: subjects, isPending, isError, refetch } = useSubjects();
  const { data: subjectProgress } = useSubjectProgress();

  const progressById = new Map(
    (subjectProgress ?? []).map((entry) => [entry.subjectId, entry] as const),
  );

  return (
    <Screen scroll>
      <View style={styles.heading}>
        <Text style={[styles.title, { color: colors.foreground }]}>Practice</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>Choose a subject and build your confidence.</Text>
      </View>
      <SectionTitle title="All subjects" />

      {isPending ? (
        <View style={{ gap: 12 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} style={[styles.skeletonRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.skeletonBadge, { backgroundColor: colors.secondary }]} />
              <View style={{ flex: 1, gap: 8 }}>
                <View style={[styles.skeletonLine, { backgroundColor: colors.secondary, width: '45%' }]} />
                <View style={[styles.skeletonLine, { backgroundColor: colors.secondary, width: '70%', height: 9 }]} />
              </View>
            </View>
          ))}
        </View>
      ) : isError ? (
        <View style={[styles.errorCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="wifi-off" size={20} color={colors.mutedForeground} />
          <Text style={[styles.errorText, { color: colors.mutedForeground }]}>Could not load subjects. Check your connection.</Text>
          <Pressable onPress={() => refetch()} style={[styles.retryButton, { backgroundColor: colors.primary }]}>
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          {(subjects ?? []).map((subject) => {
            const entry = progressById.get(subject.id);
            const completed = entry?.completed ?? subject.progress?.completed ?? 0;
            const total = entry?.total ?? subject.progress?.total ?? 0;
            const ratio = total > 0 ? Math.min(completed / total, 1) : 0;
            return (
              <Pressable
                key={subject.id}
                onPress={() => router.push({ pathname: '/subject/[subject]', params: { subject: subject.id } })}
                style={({ pressed }) => [styles.subjectRow, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.86 : 1 }]}
              >
                <IconBadge icon={subject.icon} color={subject.color} size={47} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.subjectName, { color: colors.foreground }]}>{subject.name}</Text>
                  <Text style={[styles.meta, { color: colors.mutedForeground }]}>
                    {subject.topics.length} topics · {completed} questions completed
                  </Text>
                  <View style={styles.meterTrack}>
                    <View style={[styles.meterFill, { backgroundColor: subject.color, width: `${ratio * 100}%` }]} />
                  </View>
                </View>
                <Feather name="chevron-right" color={colors.mutedForeground} size={18} />
              </Pressable>
            );
          })}
        </View>
      )}

      {isPending ? <ActivityIndicator style={{ marginTop: 20 }} color={colors.primary} /> : null}

      <View style={[styles.infoCard, { backgroundColor: colors.secondary }]}>
        <Feather name="info" size={18} color={colors.primary} />
        <Text style={[styles.infoText, { color: colors.secondaryForeground }]}>Past questions are free. Smart Practice creates extra questions by topic and difficulty.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 24 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 27 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 5 },
  subjectRow: { minHeight: 86, borderRadius: 18, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  subjectName: { fontFamily: 'Inter_700Bold', fontSize: 14 },
  meta: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 4, marginBottom: 8 },
  meterTrack: { width: '92%', height: 5, borderRadius: 3, backgroundColor: '#E4F5EC', overflow: 'hidden' },
  meterFill: { height: '100%', borderRadius: 3 },
  skeletonRow: { minHeight: 86, borderRadius: 18, borderWidth: 1, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 12 },
  skeletonBadge: { width: 47, height: 47, borderRadius: 24 },
  skeletonLine: { height: 12, borderRadius: 6 },
  errorCard: { borderRadius: 18, borderWidth: 1, padding: 20, alignItems: 'center', gap: 12 },
  errorText: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center' },
  retryButton: { borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  infoCard: { marginTop: 22, borderRadius: 16, padding: 14, flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  infoText: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 11, lineHeight: 17 },
});
