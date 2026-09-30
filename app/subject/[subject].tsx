import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconBadge, Header, PrimaryButton, Screen, SmallPill } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useColors } from '@/hooks/useColors';
import { ApiError } from '@/lib/api';
import { useSubject, useUserProfile } from '@/lib/api/hooks';
import { Difficulty } from '@/lib/api/types';

const DIFFICULTIES: Difficulty[] = ['Easy', 'Medium', 'Hard'];

export default function SubjectScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ subject?: string; topic?: string }>();
  const subjectId = params.subject ?? '';

  const { startQuiz, generateQuiz } = useQuiz();
  const { data: profile } = useUserProfile();
  const { data: subject, isPending, isError, refetch } = useSubject(subjectId);

  const topics = useMemo(() => subject?.topics ?? [], [subject]);
  const [selectedTopic, setSelectedTopic] = useState<string>(params.topic ?? '');
  const [mode, setMode] = useState<'past' | 'ai'>('past');
  const [year, setYear] = useState<string>('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Default the topic/year once the subject arrives from the API, and keep the
  // selection valid if the topic list changes.
  useEffect(() => {
    if (topics.length === 0) return;
    setSelectedTopic((current) =>
      current && topics.includes(current) ? current : params.topic && topics.includes(params.topic) ? params.topic : topics[0],
    );
  }, [topics, params.topic]);

  useEffect(() => {
    if (year && subject?.availableYears?.includes(Number(year))) return;
    setYear(subject?.availableYears?.length ? String(subject.availableYears[0]) : '');
  }, [subject?.availableYears, year]);

  const availableYears = subject?.availableYears ?? [];
  const remainingTokens = profile?.tokens?.remaining ?? 0;
  const AI_TOKEN_COST = profile?.access?.aiQuizTokenCost ?? 50;

  const begin = async () => {
    if (!subject) return;

    if (mode === 'ai') {
      if (remainingTokens < AI_TOKEN_COST) {
        setError(`Smart Practice needs ${AI_TOKEN_COST} tokens. You have ${remainingTokens}.`);
        return;
      }
      setLoading(true);
      setError('');
      try {
        const session = await generateQuiz({ subjectId: subject.id, topic: selectedTopic, difficulty });
        router.push({ pathname: '/quiz/[quizId]', params: { quizId: session.id } });
      } catch (err) {
        setError(describeError(err, 'Could not generate a quiz. Please try again.'));
      } finally {
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setError('');
    try {
      const session = await startQuiz({
        subjectId: subject.id,
        topic: selectedTopic,
        mode: 'past',
        year: year ? Number(year) : undefined,
      });
      router.push({ pathname: '/quiz/[quizId]', params: { quizId: session.id } });
    } catch (err) {
      setError(describeError(err, 'Could not start the quiz. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  if (isPending) {
    return (
      <Screen scroll>
        <Header title="Subject" onBack={() => router.back()} />
        <View style={{ gap: 14 }}>
          <View style={[styles.skeletonHero, { backgroundColor: colors.card, borderColor: colors.border }]} />
          <View style={[styles.skeletonLine, { backgroundColor: colors.muted, width: '35%' }]} />
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.skeletonChip, { backgroundColor: colors.card, borderColor: colors.border }]} />
          ))}
        </View>
      </Screen>
    );
  }

  if (isError || !subject) {
    return (
      <Screen scroll>
        <Header title="Subject" onBack={() => router.back()} />
        <View style={[styles.errorCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="wifi-off" size={22} color={colors.mutedForeground} />
          <Text style={[styles.errorTitle, { color: colors.foreground }]}>Could not load this subject</Text>
          <Text style={[styles.errorBody, { color: colors.mutedForeground }]}>
            Check your connection and try again.
          </Text>
          <Pressable onPress={() => refetch()} style={[styles.retryButton, { backgroundColor: colors.primary }]}>
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
          </Pressable>
        </View>
      </Screen>
    );
  }

  const completed = subject.progress?.completed ?? 0;
  const total = subject.progress?.total ?? 0;

  return (
    <Screen scroll>
      <Header title={subject.name} subtitle="Choose your practice mode" onBack={() => router.back()} />
      <View style={[styles.subjectHero, { backgroundColor: subject.color }]}>
        <IconBadge icon={subject.icon} color="#FFFFFF" size={50} />
        <View style={{ flex: 1 }}>
          <Text style={styles.heroTitle}>{subject.name}</Text>
          <Text style={styles.heroSubtitle}>
            {completed}/{total} questions completed
          </Text>
        </View>
        <Feather name="book-open" size={28} color="rgba(255,255,255,0.48)" />
      </View>

      <View style={[styles.modeSwitch, { backgroundColor: colors.secondary }]}>
        <Pressable onPress={() => { setMode('past'); setError(''); }} style={[styles.modeItem, mode === 'past' && { backgroundColor: colors.card, shadowColor: colors.foreground, shadowOpacity: 0.06, shadowRadius: 8 }]}>
          <Feather name="book-open" size={16} color={mode === 'past' ? colors.primary : colors.mutedForeground} />
          <Text style={[styles.modeText, { color: mode === 'past' ? colors.primary : colors.mutedForeground }]}>Past questions</Text>
        </Pressable>
        <Pressable onPress={() => { setMode('ai'); setError(''); }} style={[styles.modeItem, mode === 'ai' && { backgroundColor: colors.card, shadowColor: colors.foreground, shadowOpacity: 0.06, shadowRadius: 8 }]}>
          <Feather name="zap" size={16} color={mode === 'ai' ? colors.accentForeground : colors.mutedForeground} />
          <Text style={[styles.modeText, { color: mode === 'ai' ? colors.accentForeground : colors.mutedForeground }]}>Smart practice</Text>
          <SmallPill label="PRO" color={colors.accent} textColor={colors.accentForeground} />
        </Pressable>
      </View>

      <Text style={[styles.label, { color: colors.foreground }]}>Select a topic</Text>
      {topics.length === 0 ? (
        <Text style={[styles.emptyTopics, { color: colors.mutedForeground }]}>
          No topics have been added to this subject yet.
        </Text>
      ) : (
        <View style={styles.topicWrap}>
          {topics.map((topic) => (
            <Pressable key={topic} onPress={() => { setSelectedTopic(topic); setError(''); }} style={[styles.topicChip, { borderColor: selectedTopic === topic ? subject.color : colors.border, backgroundColor: selectedTopic === topic ? `${subject.color}14` : colors.card }]}>
              <Text style={[styles.topicText, { color: selectedTopic === topic ? subject.color : colors.mutedForeground }]}>{topic}</Text>
              {selectedTopic === topic ? <Feather name="check" size={13} color={subject.color} /> : null}
            </Pressable>
          ))}
        </View>
      )}

      {mode === 'past' ? (
        <>
          <Text style={[styles.label, { color: colors.foreground }]}>Choose a year</Text>
          {availableYears.length === 0 ? (
            <Text style={[styles.emptyTopics, { color: colors.mutedForeground }]}>
              No past questions are available for this subject yet.
            </Text>
          ) : (
            <View style={styles.yearRow}>
              {availableYears.map((item) => (
                <Pressable key={item} onPress={() => { setYear(String(item)); setError(''); }} style={[styles.yearChip, { backgroundColor: year === String(item) ? colors.primary : colors.card, borderColor: year === String(item) ? colors.primary : colors.border }]}>
                  <Text style={[styles.yearText, { color: year === String(item) ? '#FFFFFF' : colors.mutedForeground }]}>{item}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      ) : (
        <>
          <Text style={[styles.label, { color: colors.foreground }]}>Difficulty</Text>
          <View style={styles.yearRow}>
            {DIFFICULTIES.map((item) => (
              <Pressable key={item} onPress={() => { setDifficulty(item); setError(''); }} style={[styles.yearChip, { backgroundColor: difficulty === item ? colors.accent : colors.card, borderColor: difficulty === item ? colors.accent : colors.border }]}>
                <Text style={[styles.yearText, { color: difficulty === item ? colors.accentForeground : colors.mutedForeground }]}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={[styles.costNote, { color: colors.mutedForeground }]}>
            Uses {AI_TOKEN_COST} tokens · you have {remainingTokens.toLocaleString()}
          </Text>
        </>
      )}

      {error ? (
        <View style={[styles.errorCardInline, { backgroundColor: '#FDE9E9', borderColor: '#F3D8D8' }]}>
          <Feather name="alert-circle" size={15} color={colors.red} />
          <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
        </View>
      ) : null}

      <View style={styles.startWrap}>
        <PrimaryButton
          title={
            mode === 'past'
              ? 'Start past questions'
              : remainingTokens < AI_TOKEN_COST
                ? 'Get tokens to practise'
                : 'Generate smart quiz'
          }
          icon={mode === 'past' ? 'arrow-right' : remainingTokens < AI_TOKEN_COST ? 'zap' : 'zap'}
          onPress={begin}
          loading={loading}
          disabled={loading || topics.length === 0 || (mode === 'past' && availableYears.length === 0)}
        />
      </View>
    </Screen>
  );
}

function describeError(err: unknown, fallback: string): string {
  if (ApiError.isApiError(err)) {
    if (err.status === 404) {
      return 'No questions are available for this topic and year yet. Try another year or topic.';
    }
    if (err.isPaymentRequired) return err.message;
    return err.message || fallback;
  }
  return fallback;
}

const styles = StyleSheet.create({
  subjectHero: { borderRadius: 21, minHeight: 112, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 17 },
  heroTitle: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 20 },
  heroSubtitle: { color: 'rgba(255,255,255,0.75)', fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 5 },
  modeSwitch: { borderRadius: 16, padding: 4, flexDirection: 'row', gap: 4, marginBottom: 26 },
  modeItem: { flex: 1, minHeight: 45, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 5 },
  modeText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  label: { fontFamily: 'Inter_700Bold', fontSize: 14, marginBottom: 11 },
  topicWrap: { gap: 9, marginBottom: 25 },
  topicChip: { minHeight: 46, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topicText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  emptyTopics: { fontFamily: 'Inter_400Regular', fontSize: 12, marginBottom: 25 },
  yearRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 22 },
  yearChip: { minWidth: 56, minHeight: 40, borderRadius: 13, borderWidth: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
  yearText: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  costNote: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: -8, marginBottom: 22 },
  startWrap: { marginTop: 2 },
  errorCard: { borderWidth: 1, borderRadius: 18, padding: 22, alignItems: 'center', gap: 10 },
  errorCardInline: { borderWidth: 1, borderRadius: 14, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  errorTitle: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  errorBody: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center' },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 11, flex: 1 },
  retryButton: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10, marginTop: 4 },
  retryText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  skeletonHero: { height: 112, borderRadius: 21, borderWidth: 1, marginBottom: 6 },
  skeletonLine: { height: 14, borderRadius: 7 },
  skeletonChip: { height: 46, borderRadius: 14, borderWidth: 1 },
});
