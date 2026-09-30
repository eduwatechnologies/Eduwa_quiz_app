import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Dimensions, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useColors } from '@/hooks/useColors';

const { width } = Dimensions.get('window');

type OnboardingStep = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  gradient: [string, string];
  icon: React.ComponentProps<typeof Feather>['name'];
  secondaryIcon: React.ComponentProps<typeof Feather>['name'];
  badgeText: string;
  imagePrompt: string;
};

const steps: OnboardingStep[] = [
  {
    id: '1',
    eyebrow: 'STEP 1 OF 3',
    title: 'JAMB past questions, organized.',
    description:
      'Every subject, topic, and past year at your fingertips. Practice Mathematics, English, Physics, Chemistry, and Biology with curated questions from real JAMB exams.',
    gradient: ['#159A63', '#0B754A'],
    icon: 'book-open',
    secondaryIcon: 'check-circle',
    badgeText: '5 SUBJECTS',
    imagePrompt:
      'Student studying with textbooks, notes, and practice question papers on a clean desk, education, learning, bright light, modern flat illustration, green and white palette, African student character',
  },
  {
    id: '2',
    eyebrow: 'STEP 2 OF 3',
    title: 'Practice smarter with AI.',
    description:
      'Smart Practice generates unlimited personalized questions by topic and difficulty. Answer explanations help you understand why you got it right — or what to review.',
    gradient: ['#F0A431', '#D9871C'],
    icon: 'zap',
    secondaryIcon: 'cpu',
    badgeText: 'AI-POWERED',
    imagePrompt:
      'Brain with glowing circuits connected to books and questions, AI learning assistant, education technology, modern gradient illustration, warm orange colors, futuristic study companion',
  },
  {
    id: '3',
    eyebrow: 'STEP 3 OF 3',
    title: 'Your private study coach.',
    description:
      'Track streaks, see progress trends, and get performance insights. Tap the Coach microphone for a voice conversation about your next best study step.',
    gradient: ['#4D9BE8', '#2F7FD0'],
    icon: 'mic',
    secondaryIcon: 'trending-up',
    badgeText: 'VOICE COACH',
    imagePrompt:
      'Student smiling while using a voice assistant app on phone, progress charts and graphs floating around, success, achievement, motivation, blue and white modern illustration, cheerful academic atmosphere',
  },
];

function StepDots({ current }: { current: number }) {
  const colors = useColors();
  return (
    <View style={styles.dots}>
      {steps.map((step, index) => (
        <View
          key={step.id}
          style={[
            styles.dot,
            index === current
              ? [styles.dotActive, { backgroundColor: colors.primary }]
              : { backgroundColor: colors.border },
          ]}
        />
      ))}
    </View>
  );
}

export default function OnboardingScreen() {
  const colors = useColors();
  const { step } = useLocalSearchParams<{ step?: string }>();
  const { completeOnboarding, hasSeenOnboarding, isAuthenticated } = useQuiz();

  const currentIndex = useMemo(() => {
    const index = steps.findIndex((s) => s.id === step);
    return index >= 0 ? index : 0;
  }, [step]);

  const currentStep = steps[currentIndex];
  const isLast = currentIndex === steps.length - 1;
  const isFirst = currentIndex === 0;

  const goNext = () => {
    if (isLast) {
      completeOnboarding();
      router.replace('/');
    } else {
      const nextStep = steps[currentIndex + 1];
      router.push(`/onboarding/${nextStep.id}` as any);
    }
  };

  const goSkip = () => {
    completeOnboarding();
    router.replace('/');
  };

  const goBack = () => {
    if (isFirst) {
      if (isAuthenticated) {
        router.replace('/');
      } else {
        router.replace('/signin');
      }
    } else {
      router.back();
    }
  };

  const imageUrl = useMemo(() => {
    const encoded = encodeURIComponent(currentStep.imagePrompt);
    return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encoded}&image_size=landscape_16_9`;
  }, [currentStep.imagePrompt]);

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.topRow}>
        <Pressable onPress={goBack} hitSlop={10} style={styles.closeBtn}>
          <Feather name={isFirst ? 'arrow-left' : 'chevron-left'} size={20} color={colors.foreground} />
        </Pressable>
        {!isLast ? (
          <Pressable onPress={goSkip} hitSlop={10}>
            <Text style={[styles.skip, { color: colors.mutedForeground }]}>Skip</Text>
          </Pressable>
        ) : (
          <View style={{ width: 42 }} />
        )}
      </View>

      <View style={styles.heroWrap}>
        <LinearGradient
          colors={currentStep.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroGradient}
        >
          <Image
            source={{ uri: imageUrl }}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.badge}>
            <Feather name={currentStep.secondaryIcon} size={12} color="rgba(255,255,255,0.8)" />
            <Text style={styles.badgeText}>{currentStep.badgeText}</Text>
          </View>
          <View style={styles.iconOrb}>
            <Feather name={currentStep.icon} size={width > 400 ? 44 : 36} color="#FFFFFF" />
          </View>
        </LinearGradient>
      </View>

      <View style={styles.copy}>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{currentStep.eyebrow}</Text>
        <Text style={[styles.title, { color: colors.foreground }]}>{currentStep.title}</Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{currentStep.description}</Text>
      </View>

      <StepDots current={currentIndex} />

      <View style={styles.actionWrap}>
        <PrimaryButton
          title={isLast ? 'Get started' : 'Continue'}
          icon={isLast ? 'check' : 'arrow-right'}
          onPress={goNext}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 18, paddingBottom: 14 },
  closeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  skip: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  heroWrap: { marginTop: 4, marginBottom: 26 },
  heroGradient: {
    width: '100%',
    aspectRatio: 16 / 10,
    borderRadius: 26,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.78,
  },
  badge: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.26)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 99,
  },
  badgeText: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 9, letterSpacing: 0.4 },
  iconOrb: {
    width: width > 400 ? 104 : 88,
    height: width > 400 ? 104 : 88,
    borderRadius: 34,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  copy: { marginBottom: 22, paddingHorizontal: 4 },
  eyebrow: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 1.1 },
  title: { fontFamily: 'Inter_700Bold', fontSize: width > 400 ? 28 : 24, lineHeight: 34, marginTop: 9 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, marginTop: 10, maxWidth: 330 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 22, paddingHorizontal: 4 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dotActive: { width: 22, borderRadius: 3 },
  actionWrap: { marginTop: 2, paddingBottom: 40 },
});
