import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Header, PrimaryButton, ProgressBar, Screen } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useColors } from '@/hooks/useColors';

export default function QuizScreen() {
  const colors = useColors();
  const { activeQuiz, completeQuiz } = useQuiz();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const quiz = activeQuiz;
  const question = quiz?.questions[index];
  const selected = question ? answers[question.id] : undefined;
  const isLast = Boolean(quiz && index === quiz.questions.length - 1);
  const letter = useMemo(() => ['A', 'B', 'C', 'D', 'E'], []);

  if (!quiz || !question) {
    return <Screen><View style={styles.missing}><Feather name="alert-circle" size={34} color={colors.orange} /><Text style={[styles.missingTitle, { color: colors.foreground }]}>Quiz session not found</Text><PrimaryButton title="Back to practice" onPress={() => router.replace('/practice')} /></View></Screen>;
  }

  // Options are stored as plain text on the server (e.g. ["6", "7", "8", "9"]),
  // but some legacy/demo banks prefix them ("A. 6"). Strip a leading label
  // only when one is actually present so the choice text is never truncated.
  const optionText = (option: string) => option.replace(/^[A-Ea-e][.)]\s*/, '');

  const choose = (optionLetter: string) => setAnswers((previous) => ({ ...previous, [question.id]: optionLetter }));

  const next = async () => {
    if (!selected || submitting) return;
    if (isLast) {
      setSubmitting(true);
      try {
        const result = await completeQuiz(answers);
        if (result) router.replace({ pathname: '/results/[attemptId]', params: { attemptId: result.id } });
      } finally {
        setSubmitting(false);
      }
    } else {
      setIndex((current) => current + 1);
    }
  };

  return (
    <Screen scroll style={{ paddingBottom: 24 }}>
      <Header title={quiz.subjectName} subtitle={`${quiz.topic} · ${quiz.mode === 'ai' ? 'Smart practice' : `${quiz.year ?? 2021} past questions`}`} onBack={() => router.back()} right={<Text style={[styles.counter, { color: colors.primary }]}>{index + 1}/{quiz.questions.length}</Text>} />
      <ProgressBar progress={(index + 1) / quiz.questions.length} color={quiz.mode === 'ai' ? colors.accent : colors.primary} />
      <View style={styles.questionHeader}>
        <Text style={[styles.questionKicker, { color: colors.primary }]}>QUESTION {index + 1}</Text>
        <Text style={[styles.questionText, { color: colors.foreground }]}>{question.text}</Text>
      </View>
      <View style={{ gap: 10 }}>
        {question.options.map((option, optionIndex) => {
          const optionLetter = letter[optionIndex];
          const isSelected = selected === optionLetter;
          return (
            <Pressable key={optionLetter} onPress={() => choose(optionLetter)} style={({ pressed }) => [styles.option, { backgroundColor: isSelected ? `${colors.primary}12` : colors.card, borderColor: isSelected ? colors.primary : colors.border, opacity: pressed ? 0.86 : 1 }]}>
              <View style={[styles.optionLetter, { backgroundColor: isSelected ? colors.primary : colors.secondary }]}><Text style={[styles.optionLetterText, { color: isSelected ? '#FFFFFF' : colors.primary }]}>{optionLetter}</Text></View>
              <Text style={[styles.optionText, { color: colors.foreground }]}>{optionText(option)}</Text>
              {isSelected ? <Feather name="check-circle" size={18} color={colors.primary} /> : null}
            </Pressable>
          );
        })}
      </View>
      <View style={styles.explain}>
        <Feather name="info" size={15} color={colors.mutedForeground} />
        <Text style={[styles.explainText, { color: colors.mutedForeground }]}>Choose the best answer. You can review your explanation after finishing.</Text>
      </View>
      <PrimaryButton title={isLast ? 'Finish quiz' : 'Next question'} icon={isLast ? 'check' : 'arrow-right'} onPress={next} disabled={!selected || submitting} loading={submitting} style={{ marginTop: 18 }} />
      <View style={[styles.adSpace, { borderColor: colors.border, backgroundColor: colors.muted }]}><Feather name="minus" size={16} color={colors.mutedForeground} /><Text style={[styles.adText, { color: colors.mutedForeground }]}>Ad space</Text></View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  counter: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  questionHeader: { paddingVertical: 25 },
  questionKicker: { fontFamily: 'Inter_700Bold', fontSize: 11, letterSpacing: 1, marginBottom: 10 },
  questionText: { fontFamily: 'Inter_700Bold', fontSize: 22, lineHeight: 30 },
  option: { minHeight: 64, borderRadius: 17, borderWidth: 1, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 12 },
  optionLetter: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  optionLetterText: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  optionText: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 14, lineHeight: 20 },
  explain: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 18, paddingHorizontal: 3 },
  explainText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17 },
  adSpace: { minHeight: 54, borderWidth: 1, borderStyle: 'dashed', borderRadius: 13, marginTop: 18, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 5 },
  adText: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  missingTitle: { fontFamily: 'Inter_700Bold', fontSize: 18 },
});