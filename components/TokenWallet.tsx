import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { TOKEN_PACKS, TokenPackId } from '@/lib/api/config';
import { useBuyTokens, useTokenWallet } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export function TokenWallet({ compact = false }: { compact?: boolean }) {
  const colors = useColors();
  const { data: wallet, isPending } = useTokenWallet();
  const buyTokens = useBuyTokens();
  const [error, setError] = useState('');

  const total = wallet?.total ?? 0;
  const used = wallet?.used ?? 0;
  const remaining = wallet?.remaining ?? 0;
  const usedProgress = total ? Math.min(used / total, 1) : 0;

  const handleBuyTokens = (packId: TokenPackId) => {
    setError('');
    buyTokens.mutate(
      { packId, paymentReference: `ref-${Date.now()}`, provider: 'paystack' },
      {
        onError: () => setError('Could not purchase tokens. Please try again.'),
      },
    );
  };

  const isBuying = buyTokens.isPending;
  const buyingPack = buyTokens.isPending ? buyTokens.variables?.packId : null;

  if (compact) {
    return (
      <Pressable
        onPress={() => router.push('/tokens')}
        style={[styles.compactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        accessibilityLabel="Open token wallet"
      >
        <View style={[styles.compactIcon, { backgroundColor: colors.secondary }]}>
          <Feather name="zap" size={15} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.compactHeading}>
            <Text style={[styles.compactTitle, { color: colors.foreground }]}>AI tokens</Text>
            {isPending ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <Text style={[styles.compactRemaining, { color: colors.primary }]}>
                {remaining.toLocaleString()} <Text style={[styles.compactTotal, { color: colors.mutedForeground }]}> / {total.toLocaleString()}</Text>
              </Text>
            )}
          </View>
          <View style={[styles.compactTrack, { backgroundColor: colors.secondary }]}>
            <View style={[styles.compactFill, { backgroundColor: colors.primary, width: `${usedProgress * 100}%` }]} />
          </View>
        </View>
        <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.headingRow}>
        <View style={[styles.icon, { backgroundColor: colors.secondary }]}>
          <Feather name="zap" size={16} color={colors.primary} />
        </View>
        <View style={styles.headingCopy}>
          <Text style={[styles.title, { color: colors.foreground }]}>AI token wallet</Text>
          <Text style={[styles.caption, { color: colors.mutedForeground }]}>Used for Smart Practice and voice coaching</Text>
        </View>
        {isPending ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Text style={[styles.remaining, { color: colors.primary }]}>{remaining.toLocaleString()}</Text>
        )}
      </View>
      <View style={[styles.track, { backgroundColor: colors.secondary }]}>
        <View style={[styles.fill, { backgroundColor: colors.primary, width: `${usedProgress * 100}%` }]} />
      </View>
      <View style={styles.statsRow}>
        <View><Text style={[styles.statValue, { color: colors.foreground }]}>{total.toLocaleString()}</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Total</Text></View>
        <View><Text style={[styles.statValue, { color: colors.orange }]}>{used.toLocaleString()}</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Used</Text></View>
        <View><Text style={[styles.statValue, { color: colors.primary }]}>{remaining.toLocaleString()}</Text><Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Remaining</Text></View>
      </View>
      <View style={styles.buyRow}>
        {(['pack-500', 'pack-1500'] as TokenPackId[]).map((packId, index) => (
          <Pressable
            key={packId}
            onPress={() => handleBuyTokens(packId)}
            style={[
              styles.buyButton,
              index === 1
                ? { backgroundColor: colors.primary, borderColor: colors.primary }
                : { borderColor: colors.border },
            ]}
            disabled={isBuying}
          >
            {isBuying && buyingPack === packId ? (
              <ActivityIndicator size="small" color={index === 1 ? colors.primaryForeground : colors.primary} />
            ) : (
              <Feather
                name={index === 1 ? 'shopping-bag' : 'plus'}
                size={13}
                color={index === 1 ? colors.primaryForeground : colors.primary}
              />
            )}
            <Text style={[styles.buyText, { color: index === 1 ? colors.primaryForeground : colors.primary }]}>
              {TOKEN_PACKS[packId].tokens.toLocaleString()} tokens
            </Text>
          </Pressable>
        ))}
      </View>
      {error ? <Text style={[styles.buyError, { color: colors.red }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 19, padding: 14, marginBottom: 25 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headingCopy: { flex: 1 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  caption: { fontFamily: 'Inter_400Regular', fontSize: 9, marginTop: 3 },
  remaining: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  track: { height: 6, borderRadius: 3, overflow: 'hidden', marginTop: 14 },
  fill: { height: '100%', borderRadius: 3 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  statValue: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 9, marginTop: 2 },
  buyRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  buyButton: { flex: 1, minHeight: 34, borderRadius: 11, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  buyText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  buyError: { fontFamily: 'Inter_500Medium', fontSize: 10, textAlign: 'center', marginTop: 8 },

  compactCard: { borderWidth: 1, borderRadius: 17, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 20, flexDirection: 'row', alignItems: 'center', gap: 11 },
  compactIcon: { width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  compactHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  compactTitle: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  compactRemaining: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  compactTotal: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  compactTrack: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 7 },
  compactFill: { height: '100%', borderRadius: 2 },
});
