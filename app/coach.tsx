import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useQuiz } from '@/context/QuizContext';
import { useCoachSuggestions, useSendCoachMessage, useStartCoachSession, useUserProfile } from '@/lib/api/hooks';
import { ApiError } from '@/lib/api/types';
import { useColors } from '@/hooks/useColors';

type Voice = {
  name: string;
  description: string;
  colors: [string, string, string];
};

function VoiceWave({ color }: { color: string }) {
  const barOne = useSharedValue(0.35);
  const barTwo = useSharedValue(0.7);
  const barThree = useSharedValue(1);
  const barFour = useSharedValue(0.6);
  const barFive = useSharedValue(0.3);

  useEffect(() => {
    const bars = [barOne, barTwo, barThree, barFour, barFive];
    bars.forEach((bar, index) => {
      bar.value = withRepeat(
        withSequence(
          withTiming(index % 2 ? 0.25 : 0.45, { duration: 360 + index * 55, easing: Easing.inOut(Easing.ease) }),
          withTiming(index % 2 ? 0.9 : 1, { duration: 420 + index * 45, easing: Easing.inOut(Easing.ease) }),
        ),
        -1,
        false,
      );
    });
  }, [barOne, barTwo, barThree, barFour, barFive]);

  const barStyles = [
    useAnimatedStyle(() => ({ height: interpolate(barOne.value, [0, 1], [10, 38]) })),
    useAnimatedStyle(() => ({ height: interpolate(barTwo.value, [0, 1], [15, 48]) })),
    useAnimatedStyle(() => ({ height: interpolate(barThree.value, [0, 1], [18, 56]) })),
    useAnimatedStyle(() => ({ height: interpolate(barFour.value, [0, 1], [15, 48]) })),
    useAnimatedStyle(() => ({ height: interpolate(barFive.value, [0, 1], [10, 38]) })),
  ];

  return (
    <View style={styles.voiceWave} accessibilityLabel="Voice activity">
      {barStyles.map((barStyle, index) => (
        <Animated.View key={index} style={[styles.voiceWaveBar, { backgroundColor: color }, barStyle]} />
      ))}
    </View>
  );
}

export default function CoachScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { history, canUseCoach, remainingTokens } = useQuiz();
  const { data: profile } = useUserProfile();
  const messageCost = profile?.access?.coachMessageTokenCost ?? 10;
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [coachReply, setCoachReply] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const pulse = useSharedValue(1);

  const { data: suggestions } = useCoachSuggestions();
  const startCoachSession = useStartCoachSession();
  const sendCoachMessage = useSendCoachMessage();

  const selectedVoice: Voice = {
    name: 'Juniper',
    description: 'Open and upbeat',
    colors: ['#E7FAFF', '#B8EEFF', '#1377E5'],
  };

  const performance = useMemo(() => {
    if (!history.length) return 76;
    const totalQuestions = history.reduce((sum, item) => sum + item.questionsCount, 0);
    const totalCorrect = history.reduce((sum, item) => sum + item.score, 0);
    return totalQuestions ? Math.round((totalCorrect / totalQuestions) * 100) : 76;
  }, [history]);

  const coachSuggestions = useMemo(() => {
    if (!suggestions?.length) {
      return [
        { label: 'How can I improve my score?', prompt: 'How can I improve my score?', icon: 'trending-up' },
        { label: 'Show me my study plan', prompt: 'Show me my study plan', icon: 'map' },
      ];
    }
    return suggestions.map((s) => ({ label: s.label, prompt: s.samplePrompt, icon: s.icon }));
  }, [suggestions]);

  const coachHint = "Ask me about your performance";

  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.07, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      -1,
      true,
    );
  }, [pulse]);

  useEffect(() => {
    if (canUseCoach && !sessionId) {
      startCoachSession.mutate(
        {},
        {
          onSuccess: (data) => setSessionId(data.sessionId),
          onError: () => setTokenError('Could not start coach session. Please try again.'),
        },
      );
    }
  }, [canUseCoach, sessionId, startCoachSession]);

  const sendCoachTextMessage = async (text: string) => {
    if (!sessionId || sending) return;
    if (remainingTokens < messageCost) {
      setTokenError(`You need at least ${messageCost} AI tokens to send a message to your coach.`);
      return;
    }
    setSending(true);
    setTokenError('');
    try {
      const response = await sendCoachMessage.mutateAsync({ sessionId, text });
      setVoiceNote(response.replyText || 'No reply from coach.');
      setCoachReply(response.replyText || '');
    } catch (err) {
      if (ApiError.isApiError(err)) {
        if (err.status === 402) {
          setTokenError('You need more AI tokens to send a message to your coach.');
        } else if (err.status === 401) {
          setTokenError('Your session expired. Please sign in again.');
        } else {
          setTokenError('Something went wrong. Please try again.');
        }
      } else {
        setTokenError('Something went wrong. Please try again.');
      }
    } finally {
      setSending(false);
    }
  };

  const startVoice = () => {
    if (isListening) {
      setIsListening(false);
      const text = `You're averaging ${performance}%. I'll help you choose the next best topic to practise.`;
      void sendCoachTextMessage(text);
      return;
    }
    if (!canUseCoach) {
      setVoiceNote('You need more AI tokens to start a voice conversation.');
      setTokenError(`You need at least ${messageCost} AI tokens to use the study coach.`);
      return;
    }
    setTokenError('');
    setIsListening(true);
    setVoiceNote('');
  };

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  if (!canUseCoach) {
    return (
      <View style={[styles.lockedScreen, { backgroundColor: colors.voiceBackground }]}>
        <Pressable onPress={() => router.back()} style={styles.closeButton} accessibilityLabel="Close study coach">
          <Feather name="x" size={20} color={colors.voiceMuted} />
        </Pressable>
        <View style={styles.lockedContent}>
          <View style={[styles.lockedIcon, { backgroundColor: colors.voiceSurface }]}>
            <Feather name="zap" size={26} color={colors.voiceWhite} />
          </View>
          <Text style={[styles.lockedTitle, { color: colors.voiceWhite }]}>Out of AI tokens</Text>
          <Text style={[styles.lockedText, { color: colors.voiceMuted }]}>Top up your token wallet to keep chatting about your performance, improvement plan, and academic topics.</Text>
          <Pressable
            onPress={() => router.push({ pathname: '/tokens', params: { feature: 'coach' } })}
            style={[styles.unlockButton, { backgroundColor: colors.voiceWhite }]}
          >
            <Text style={[styles.unlockButtonText, { color: colors.voiceBackground }]}>Get tokens</Text>
            <Feather name="arrow-right" size={16} color={colors.voiceBackground} />
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.pickerScreen, { backgroundColor: colors.voiceBackground }]}>
      <View style={[styles.coachTop, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} style={styles.closeButton} accessibilityLabel="Close study coach">
          <Feather name="x" size={20} color={colors.voiceMuted} />
        </Pressable>
        <View style={styles.coachTitleGroup}>
          <Text style={[styles.coachTitle, { color: colors.voiceWhite }]}>Study coach</Text>
          <Text style={[styles.coachSubtitle, { color: colors.voiceMuted }]}>{selectedVoice.name} · {selectedVoice.description}</Text>
        </View>
        <View style={styles.topSpacer} />
      </View>

      <View style={styles.coachCenter}>
        <Text style={[styles.coachEyebrow, { color: colors.voiceMuted }]}>
          {isListening ? 'LISTENING' : 'JAMB 2026 · PRIVATE COACH'}
        </Text>
        <Animated.View style={[styles.coachOrbShadow, pulseStyle]}>
          <LinearGradient colors={selectedVoice.colors} style={styles.coachOrb} />
        </Animated.View>
        {isListening ? (
          <>
            <VoiceWave color={colors.voiceWhite} />
            <Text style={[styles.coachPrompt, { color: colors.voiceWhite }]}>Speak naturally</Text>
          </>
        ) : coachReply ? (
          <Text style={[styles.coachPrompt, { color: colors.voiceWhite }]}>{coachReply}</Text>
        ) : (
          <Text style={[styles.coachPrompt, { color: colors.voiceWhite }]}>
            {voiceNote || coachHint}
          </Text>
        )}
        {tokenError ? (
          <Text style={[styles.tokenError, { color: '#FF6B6B' }]}>{tokenError}</Text>
        ) : (
          <Text style={[styles.coachHint, { color: colors.voiceMuted }]}>
            {isListening ? 'Tap the microphone when you’re done' : 'I can suggest improvements or guide your next study step'}
          </Text>
        )}
      </View>

      <Pressable
        onPress={startVoice}
        style={[styles.voiceButton, { backgroundColor: isListening ? colors.voiceSurface : colors.voiceWhite }]}
        accessibilityLabel={isListening ? 'Stop listening' : 'Start voice conversation'}
      >
        <Feather name={isListening ? 'square' : 'mic'} size={25} color={isListening ? colors.voiceWhite : colors.voiceBackground} />
      </Pressable>
      <Text style={[styles.voiceButtonHint, { color: colors.voiceMuted }]}>
        {isListening ? 'Tap to finish' : 'Tap to talk'}
      </Text>

      <View style={[styles.coachFooter, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        {coachSuggestions.map((suggestion, index) => (
          <Pressable
            key={index}
            onPress={() => void sendCoachTextMessage(suggestion.prompt)}
            style={[styles.suggestion, { borderColor: colors.voiceSurface }]}
          >
            <Feather name={suggestion.icon as any} size={15} color={colors.voiceMuted} />
            <Text style={[styles.suggestionText, { color: colors.voiceMuted }]}>{suggestion.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pickerScreen: { flex: 1, paddingHorizontal: 20 },
  closeButton: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  topSpacer: { width: 38 },
  lockedScreen: { flex: 1, paddingHorizontal: 20 },
  lockedContent: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
  lockedIcon: { width: 72, height: 72, borderRadius: 25, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  lockedTitle: { fontFamily: 'Inter_700Bold', fontSize: 21, textAlign: 'center' },
  lockedText: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 19, textAlign: 'center', maxWidth: 285, marginTop: 10 },
  unlockButton: { minHeight: 48, borderRadius: 18, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24 },
  unlockButtonText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  coachTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  coachTitleGroup: { alignItems: 'center' },
  coachTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  coachSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 4 },
  coachCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 10 },
  coachEyebrow: { fontFamily: 'Inter_700Bold', fontSize: 9, letterSpacing: 1, marginBottom: 30 },
  coachOrbShadow: { width: 220, height: 220, borderRadius: 110, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.07)' },
  coachOrb: { width: 180, height: 180, borderRadius: 90 },
  voiceWave: { height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 30 },
  voiceWaveBar: { width: 5, minHeight: 10, borderRadius: 5 },
  coachPrompt: { fontFamily: 'Inter_600SemiBold', fontSize: 16, textAlign: 'center', marginTop: 30, maxWidth: 300, lineHeight: 22 },
  coachHint: { fontFamily: 'Inter_400Regular', fontSize: 11, textAlign: 'center', maxWidth: 280, lineHeight: 17, marginTop: 9 },
  voiceButton: { width: 66, height: 66, borderRadius: 33, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  voiceButtonHint: { fontFamily: 'Inter_400Regular', fontSize: 10, textAlign: 'center', marginTop: 11 },
  coachFooter: { flexDirection: 'row', gap: 9, paddingTop: 24 },
  suggestion: { flex: 1, height: 40, borderWidth: 1, borderRadius: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  suggestionText: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  tokenError: { fontFamily: 'Inter_400Regular', fontSize: 11, textAlign: 'center', maxWidth: 280, lineHeight: 17, marginTop: 6 },
});