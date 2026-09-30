import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Header, PrimaryButton, Screen, SectionTitle } from '@/components/AppUI';
import { useResult } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export default function ResultDetailScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ attemptId?: string }>();
  const { data: result, isPending, isError, refetch } = useResult(params.attemptId ?? '');

  if (isPending) {
    return (
      <Screen scroll>
        <Header title="Quiz result" onBack={() => router.replace('/results')} />
        <ActivityIndicator color={colors.primary} style={{ marginTop: 30 }} />
      </Screen>
    );
  }

  if (isError || !result) {
    return (
      <Screen>
        <View style={styles.missing}>
          <Text style={[styles.missingTitle, { color: colors.foreground }]}>Result not found</Text>
          <Pressable onPress={() => refetch()} style={[styles.retryButton, { backgroundColor: colors.primary }]}>
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
          </Pressable>
          <PrimaryButton title="View results" onPress={() => router.replace('/results')} />
        </View>
      </Screen>
    );
  }

  const questionCount = result.questions.length;
  const percentage = result.percentage;

  return (
    <Screen scroll>
      <Header title="Quiz result" subtitle={`${result.subjectName}${result.topic ? ` · ${result.topic}` : ''}`} onBack={() => router.replace('/results')} />
      <View style={[styles.scoreCard, { backgroundColor: colors.primary }]}>
        <Text style={styles.scoreLabel}>YOUR SCORE</Text>
        <Text style={styles.score}>{result.score}<Text style={styles.scoreTotal}>/{questionCount}</Text></Text>
        <Text style={styles.scoreMessage}>{percentage >= 70 ? 'Great work. Keep the momentum going.' : 'Good start. Review the explanations and try again.'}</Text>
      </View>
      <View style={[styles.stats, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View><Text style={[styles.statValue, { color: colors.primary }]}>{percentage}%</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Score</Text></View>
        <View><Text style={[styles.statValue, { color: colors.blue }]}>{result.score}</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Correct</Text></View>
        <View><Text style={[styles.statValue, { color: colors.red }]}>{questionCount - result.score}</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Review</Text></View>
      </View>
      <SectionTitle title="Review answers" />
      <View style={{ gap: 10 }}>
        {result.questions.map((question, index) => {
          const review = result.review.find((item) => item.questionId === question.id);
          const answer = result.answers[question.id];
          const correct = review?.isCorrect ?? answer === question.correctAnswer;
          return (
            <View key={question.id} style={[styles.reviewCard, { backgroundColor: colors.card, borderColor: correct ? colors.secondary : '#F3D8D8' }]}>
              <View style={styles.reviewTop}>
                <View style={[styles.questionNumber, { backgroundColor: correct ? colors.secondary : '#FDE9E9' }]}>
                  <Text style={[styles.questionNumberText, { color: correct ? colors.primary : colors.red }]}>{index + 1}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.reviewQuestion, { color: colors.foreground }]}>{question.text}</Text>
                  <Text style={[styles.answerLine, { color: correct ? colors.primary : colors.red }]}>
                    {correct ? 'Correct' : `Your answer: ${answer ?? 'Not answered'}`}
                  </Text>
                </View>
                <Feather name={correct ? 'check-circle' : 'x-circle'} size={19} color={correct ? colors.primary : colors.red} />
              </View>
              {!correct ? (
                <Text style={[styles.correctLine, { color: colors.mutedForeground }]}>Correct answer: {review?.correctAnswer ?? question.correctAnswer}</Text>
              ) : null}
              {question.explanation ? (
                <Text style={[styles.explanation, { color: colors.mutedForeground }]}>{question.explanation}</Text>
              ) : null}
            </View>
          );
        })}
      </View>
      <PrimaryButton
        title="Practice this topic again"
        icon="rotate-ccw"
        onPress={() => router.replace({ pathname: '/subject/[subject]', params: { subject: result.subjectName.toLowerCase().includes('english') ? 'english' : result.subjectName.toLowerCase() } })}
        style={{ marginTop: 20 }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scoreCard: { borderRadius: 22, minHeight: 176, padding: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  scoreLabel: { color: 'rgba(255,255,255,0.75)', fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 1.2 },
  score: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 56, lineHeight: 62, marginTop: 5 },
  scoreTotal: { fontSize: 25, color: 'rgba(255,255,255,0.66)' },
  scoreMessage: { color: 'rgba(255,255,255,0.84)', fontFamily: 'Inter_500Medium', fontSize: 11, marginTop: 3 },
  stats: { borderWidth: 1, borderRadius: 18, minHeight: 76, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginBottom: 24 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 17, textAlign: 'center' },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 3, textAlign: 'center' },
  reviewCard: { borderWidth: 1, borderRadius: 17, padding: 13 },
  reviewTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  questionNumber: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  questionNumberText: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  reviewQuestion: { fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 18 },
  answerLine: { fontFamily: 'Inter_700Bold', fontSize: 10, marginTop: 5 },
  correctLine: { fontFamily: 'Inter_500Medium', fontSize: 10, marginTop: 11 },
  explanation: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17, marginTop: 9, paddingTop: 9, borderTopWidth: 1, borderTopColor: '#EEF4F0' },
  missing: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  missingTitle: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  retryButton: { borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10 },
  retryText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
});
