import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { IconBadge, Screen } from '@/components/AppUI';
import { TokenWallet } from '@/components/TokenWallet';
import { useAuth, useUserProfile } from '@/lib/api/hooks';
import { clearTokens } from '@/lib/api/client';
import { useColors } from '@/hooks/useColors';

export default function ProfileScreen() {
  const colors = useColors();
  const { data: profile, isPending, isError, refetch } = useUserProfile();
  const signout = useAuth().signout;
  const [signingOut, setSigningOut] = useState(false);

  const aiCost = profile?.access?.aiQuizTokenCost ?? 50;
  const coachCost = profile?.access?.coachMessageTokenCost ?? 10;
  const canUseAi = profile?.access?.canUseAi ?? false;
  const displayName = profile?.name ?? 'Student';
  const examYear = profile?.examYear ?? '';
  const stats = profile?.stats;
  const initial = displayName.charAt(0).toUpperCase();

  const links = [
    { icon: 'user', title: 'My profile', caption: 'View and edit your information', route: '/my-profile' },
    { icon: 'award', title: 'My progress', caption: 'Review your practice activity', route: '/progress' },
    { icon: 'bell', title: 'Notifications', caption: 'Stay on top of your practice', route: '/notifications' },
    { icon: 'shopping-bag', title: 'Buy tokens', caption: 'Top up your AI token wallet', route: '/tokens' },
    { icon: 'settings', title: 'Settings', caption: 'Manage your preferences', route: '/settings' },
  ] as const;

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signout.mutateAsync();
    } catch {
      /* ignore signout transport errors and clear locally */
    } finally {
      await clearTokens();
      setSigningOut(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.heading}>
        <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{initial}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.foreground }]}>{displayName}</Text>
          <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
            {profile?.course ? `${profile.course} · ` : ''}JAMB candidate{examYear ? ` · ${examYear}` : ''}
          </Text>
          {profile?.email ? (
            <Text style={[styles.email, { color: colors.mutedForeground }]} numberOfLines={1}>{profile.email}</Text>
          ) : null}
        </View>
      </View>

      {isPending ? (
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : isError ? (
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border, gap: 10 }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>Could not load your profile.</Text>
          <Pressable onPress={() => refetch()} style={[styles.retryButton, { backgroundColor: colors.primary }]}>
            <Text style={[styles.retryText, { color: colors.primaryForeground }]}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View>
            <Text style={[styles.statNumber, { color: colors.primary }]}>{stats?.questionsAnswered ?? 0}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Questions</Text>
          </View>
          <View>
            <Text style={[styles.statNumber, { color: colors.blue }]}>{stats?.averageScore ?? 0}%</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Avg. score</Text>
          </View>
          <View>
            <Text style={[styles.statNumber, { color: colors.orange }]}>{stats?.currentStreak ?? 0}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>Day streak</Text>
          </View>
        </View>
      )}

      <View style={[styles.accountCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.accountTitle, { color: colors.foreground }]}>
            {canUseAi ? 'Smart Practice is on' : 'Top up to use Smart Practice'}
          </Text>
          <Text style={[styles.accountText, { color: colors.mutedForeground }]}>
            {aiCost} tokens per quiz · {coachCost} per coach message
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/tokens')}
          style={[styles.accountButton, { backgroundColor: canUseAi ? colors.secondary : colors.primary }]}
        >
          <Text style={[styles.accountButtonText, { color: canUseAi ? colors.primary : '#FFFFFF' }]}>
            {canUseAi ? 'Top up' : 'Get tokens'}
          </Text>
        </Pressable>
      </View>

      <TokenWallet />

      <View style={{ gap: 10 }}>
        {links.map((link) => (
          <Pressable
            key={link.title}
            onPress={() => router.push(link.route as never)}
            style={({ pressed }) => [styles.linkRow, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.86 : 1 }]}
          >
            <IconBadge icon={link.icon} color={colors.primary} size={39} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.linkTitle, { color: colors.foreground }]}>{link.title}</Text>
              <Text style={[styles.linkCaption, { color: colors.mutedForeground }]}>{link.caption}</Text>
            </View>
            <Feather name="chevron-right" size={17} color={colors.mutedForeground} />
          </Pressable>
        ))}
      </View>

      <Pressable
        onPress={handleSignOut}
        disabled={signingOut}
        style={[styles.signOutButton, { borderColor: colors.border, backgroundColor: colors.card }]}
      >
        {signingOut ? (
          <ActivityIndicator size="small" color={colors.red} />
        ) : (
          <Feather name="log-out" size={16} color={colors.red} />
        )}
        <Text style={[styles.signOutText, { color: colors.red }]}>Sign out</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'Inter_700Bold', fontSize: 25 },
  title: { fontFamily: 'Inter_700Bold', fontSize: 21 },
  subtitle: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 5 },
  email: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 3 },
  accountCard: { borderWidth: 1, borderRadius: 19, padding: 15, flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  accountTitle: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  accountText: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 5, maxWidth: 190 },
  accountButton: { borderRadius: 13, paddingHorizontal: 12, paddingVertical: 10 },
  accountButtonText: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  statsCard: { borderWidth: 1, borderRadius: 19, paddingVertical: 17, marginBottom: 24, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  statNumber: { fontFamily: 'Inter_700Bold', fontSize: 18, textAlign: 'center' },
  statLabel: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 3 },
  emptyText: { fontFamily: 'Inter_400Regular', fontSize: 12, textAlign: 'center' },
  retryButton: { borderRadius: 12, paddingHorizontal: 18, paddingVertical: 9 },
  retryText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
  linkRow: { borderWidth: 1, borderRadius: 17, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11 },
  linkTitle: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  linkCaption: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 4 },
  signOutButton: { borderRadius: 17, borderWidth: 1, marginTop: 18, paddingVertical: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  signOutText: { fontFamily: 'Inter_700Bold', fontSize: 12 },
});
