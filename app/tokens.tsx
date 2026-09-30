import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Screen } from '@/components/AppUI';
import { TokenWallet } from '@/components/TokenWallet';
import { useUserProfile } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

const COACH_MESSAGE_TOKEN_COST_FALLBACK = 10;

export default function TokensScreen() {
  const colors = useColors();
  const { data: profile } = useUserProfile();
  const params = useLocalSearchParams<{ feature?: string }>();

  const remaining = profile?.tokens?.remaining ?? 0;
  const aiCost = profile?.access?.aiQuizTokenCost ?? 50;
  const coachCost = profile?.access?.coachMessageTokenCost ?? COACH_MESSAGE_TOKEN_COST_FALLBACK;
  const isCoach = params.feature === 'coach';

  const cost = isCoach ? coachCost : aiCost;
  const canAfford = remaining >= cost;

  const close = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <Screen scroll style={{ paddingTop: 24 }}>
      <Pressable onPress={close} style={styles.close} accessibilityLabel="Close">
        <Feather name="x" size={21} color={colors.foreground} />
      </Pressable>

      <LinearGradient colors={['#FFF5D9', '#FFFDF5']} style={styles.hero}>
        <View style={[styles.heroIcon, { backgroundColor: colors.accent }]}>
          <Feather name="zap" size={28} color={colors.accentForeground} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>
          {isCoach ? 'Coach your way.' : 'Practice smarter.'}
        </Text>
        <Text style={[styles.heroText, { color: colors.accentForeground }]}>
          {isCoach
            ? 'Ask your coach about your performance, progress, and next best study step.'
            : 'Get fresh questions made around the topics you want to master.'}
        </Text>
      </LinearGradient>

      <View style={[styles.costCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.costRow}>
          <Feather name="zap" size={15} color={canAfford ? colors.primary : colors.red} />
          <Text style={[styles.costLabel, { color: colors.foreground }]}>
            {isCoach ? 'Coach message' : 'Smart Practice quiz'}
          </Text>
          <Text style={[styles.costValue, { color: canAfford ? colors.primary : colors.red }]}>
            {cost} {cost === 1 ? 'token' : 'tokens'}
          </Text>
        </View>
        <View style={styles.costRow}>
          <Feather name={canAfford ? 'check-circle' : 'alert-circle'} size={15} color={canAfford ? colors.primary : colors.red} />
          <Text style={[styles.costNote, { color: canAfford ? colors.mutedForeground : colors.red }]}>
            {canAfford
              ? `You have ${remaining.toLocaleString()} tokens — enough to continue.`
              : `You have ${remaining.toLocaleString()} tokens. Top up below to keep going.`}
          </Text>
        </View>
      </View>

      <TokenWallet />

      <View style={styles.tipList}>
        {[
          'Tokens never expire — spend them whenever you practise.',
          'Each AI quiz and coach message is charged separately.',
          'Past questions are always free.',
        ].map((item) => (
          <View key={item} style={styles.tip}>
            <View style={[styles.tipCheck, { backgroundColor: colors.secondary }]}>
              <Feather name="check" size={13} color={colors.primary} />
            </View>
            <Text style={[styles.tipText, { color: colors.foreground }]}>{item}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  close: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', marginBottom: 18 },
  hero: { borderRadius: 23, padding: 23, alignItems: 'center', marginBottom: 18 },
  heroIcon: { width: 60, height: 60, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 26 },
  heroText: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 20, textAlign: 'center', maxWidth: 270, marginTop: 8 },
  costCard: { borderWidth: 1, borderRadius: 18, padding: 15, gap: 10, marginBottom: 18 },
  costRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  costLabel: { flex: 1, fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  costValue: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  costNote: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 16 },
  tipList: { gap: 13 },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  tipCheck: { width: 27, height: 27, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  tipText: { flex: 1, fontFamily: 'Inter_600SemiBold', fontSize: 12, lineHeight: 17 },
});
