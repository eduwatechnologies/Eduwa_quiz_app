import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconBadge, ProgressBar, Screen, SectionTitle, SmallPill } from '@/components/AppUI';
import { AdBanner } from '@/components/AdBanner';
import { TokenWallet } from '@/components/TokenWallet';
import { useHome, useNotifications, useSubjects, useUserProfile } from '@/lib/api/hooks';
import { Subject } from '@/lib/api/types';
import { useColors } from '@/hooks/useColors';

export default function HomeScreen() {
  const colors = useColors();
  
  const insets = useSafeAreaInsets();
  const { data: profile } = useUserProfile();
  const { data: home, isPending: homeLoading, isError: homeError, refetch: refetchHome } = useHome();
  const { data: subjectsList, isPending: subjectsLoading } = useSubjects();
  const { data: notifications } = useNotifications();

  const top = Math.max(insets.top, 12);
  const hasUnread = notifications?.hasUnread ?? false;
  const remainingTokens = profile?.tokens?.remaining ?? 0;
  const aiCost = profile?.access?.aiQuizTokenCost ?? 50;
  const displayName = profile?.name ?? 'Student';
  const initial = displayName.charAt(0).toUpperCase();

  const subjects: Subject[] = subjectsList ?? [];
  const heroContinue = home?.heroContinueSubject ?? null;
  const featured =
    subjects.find((subject) => subject.id === heroContinue?.id) ??
    subjects[0] ??
    null;

  const dailyGoal = home?.dailyGoalProgress;
  const dailyProgress =
    dailyGoal && dailyGoal.target > 0 ? dailyGoal.completed / dailyGoal.target : 0;
  const continueProgress = heroContinue?.progress ?? 0;
  const continueMeta =
    heroContinue?.ofTotal ??
    (featured ? `${featured.progress?.completed ?? 0} of ${featured.progress?.total ?? 0} questions` : 'Start a quiz');

  return (
    <Screen scroll style={{ paddingTop: top + 8 }}>
      <View style={styles.topRow}>
        <View style={styles.headerCopy}>
          <Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>
            {home?.greeting ?? 'Welcome back'},
          </Text>
          <Text style={[styles.greeting, { color: colors.foreground }]}>{displayName}</Text>
          <View style={styles.contextRow}>
            <View style={[styles.contextDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.contextText, { color: colors.mutedForeground }]}>
              {home?.examPlan ?? 'JAMB 2026 · CBT preparation'}
            </Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => router.push('/notifications')}
            style={[styles.notificationButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            accessibilityLabel="Notifications"
          >
            <Feather name="bell" size={19} color={colors.foreground} />
            {hasUnread ? (
              <View style={[styles.notificationDot, { backgroundColor: colors.red, borderColor: colors.background }]} />
            ) : null}
          </Pressable>
          <Pressable
            style={[styles.profileButton, { backgroundColor: colors.secondary }]}
            onPress={() => router.push('/my-profile')}
            accessibilityLabel="Open profile"
          >
            <Text style={[styles.profileInitial, { color: colors.primary }]}>{initial}</Text>
            <View style={[styles.profileStatus, { backgroundColor: colors.primary, borderColor: colors.background }]} />
          </Pressable>
        </View>
      </View>

      <LinearGradient colors={['#159A63', '#0B754A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.heroCard}>
        <View style={styles.heroCopy}>
          <View style={styles.heroTopLine}>
            <SmallPill label="JAMB 2026" color="rgba(255,255,255,0.18)" />
            <Text style={styles.heroStreak}>
              <Feather name="zap" size={11} color="#FFFFFF" /> {home?.streak ?? 0} day streak
            </Text>
          </View>
          <Text style={styles.heroTitle}>Build your score,{'\n'}one question at a time.</Text>
          <Text style={styles.heroSubtitle}>
            Answer {dailyGoal?.target ?? 20} questions today and keep your preparation moving.
          </Text>
          {dailyGoal ? (
            <View style={styles.heroProgressTrack}>
              <View style={[styles.heroProgressFill, { width: `${Math.min(dailyProgress, 1) * 100}%` }]} />
            </View>
          ) : null}
          <Pressable
            style={styles.heroButton}
            onPress={() =>
              featured
                ? router.push({ pathname: '/subject/[subject]', params: { subject: featured.id } })
                : router.push('/practice')
            }
          >
            <Text style={[styles.heroButtonText, { color: colors.primary }]}>Continue practice</Text>
            <Feather name="arrow-right" size={15} color={colors.primary} />
          </Pressable>
        </View>
        <View style={styles.heroMark}>
          <View style={styles.heroOrb}><Feather name="book-open" size={29} color="#FFFFFF" /></View>
          <Feather name="award" size={32} color="rgba(255,255,255,0.72)" />
          <View style={styles.heroSpark}><Feather name="check" size={14} color={colors.primary} /></View>
        </View>
      </LinearGradient>

      <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Feather name="zap" size={16} color={colors.orange} />
            <Text style={[styles.statBigLabel, { color: colors.mutedForeground }]}>Current streak</Text>
          </View>
          <Text style={[styles.statBigValue, { color: colors.foreground }]}>{home?.stats.streak ?? '0 days'}</Text>
          <Text style={[styles.statSubText, { color: colors.mutedForeground }]}>
            {homeError
              ? 'Could not load your stats. Pull to refresh.'
              : 'Keep it going — one question a day counts.'}
          </Text>
        </View>
        <View style={[styles.streakOrb, { backgroundColor: colors.orange }]}>
          <Feather name="zap" size={28} color="#FFFFFF" />
        </View>
      </View>

      <TokenWallet compact />

      <SectionTitle title="Continue practice" />
      {featured ? (
        <Pressable
          onPress={() => router.push({ pathname: '/subject/[subject]', params: { subject: featured.id } })}
          style={({ pressed }) => [styles.continueCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.88 : 1 }]}
        >
          <IconBadge icon={featured.icon} color={featured.color} size={45} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {heroContinue?.topic ? `${featured.name} · ${heroContinue.topic}` : featured.name}
            </Text>
            <Text style={[styles.cardMeta, { color: colors.mutedForeground }]}>{continueMeta}</Text>
            <ProgressBar progress={continueProgress} color={featured.color} />
          </View>
          <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
        </Pressable>
      ) : (
        <View style={[styles.continueCard, { backgroundColor: colors.card, borderColor: colors.border, alignItems: 'center' }]}>
          {subjectsLoading || homeLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : (
            <>
              <Text style={[styles.cardMeta, { color: colors.mutedForeground }]}>No practice in progress yet.</Text>
              <Pressable onPress={() => router.push('/practice')}>
                <Text style={[styles.cardTitle, { color: colors.primary }]}>Browse subjects</Text>
              </Pressable>
            </>
          )}
        </View>
      )}

      <SectionTitle title="Your subjects" action="See all" onAction={() => router.push('/practice')} />
      {subjectsLoading ? (
        <View style={styles.subjectGrid}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={[styles.subjectCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[styles.skeletonBadge, { backgroundColor: colors.secondary }]} />
              <View style={[styles.skeletonLine, { backgroundColor: colors.secondary, width: '70%' }]} />
              <View style={[styles.skeletonLine, { backgroundColor: colors.secondary, width: '45%', height: 9 }]} />
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.subjectGrid}>
          {subjects.map((subject) => (
            <Pressable
              key={subject.id}
              onPress={() => router.push({ pathname: '/subject/[subject]', params: { subject: subject.id } })}
              style={({ pressed }) => [styles.subjectCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.86 : 1 }]}
            >
              <IconBadge icon={subject.icon} color={subject.color} size={42} />
              <Text style={[styles.subjectName, { color: colors.foreground }]} numberOfLines={1}>{subject.shortName}</Text>
              <Text style={[styles.subjectCount, { color: colors.mutedForeground }]}>
                {subject.progress?.completed ?? 0}/{subject.progress?.total ?? 0} done
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      <AdBanner placement="home" />

      <SectionTitle title="Smart practice" />
      <Pressable onPress={() => router.push('/tokens')} style={[styles.smartCard, { backgroundColor: '#FFF7E8', borderColor: '#F5D99D' }]}>
        <View style={[styles.smartIcon, { backgroundColor: '#FDE5B6' }]}><Feather name="zap" size={18} color={colors.accentForeground} /></View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: colors.foreground }]}>
            {home?.smartPracticePromo.ctaText ?? 'Practice smarter with AI'}
          </Text>
          <Text style={[styles.cardMeta, { color: colors.accentForeground }]}>
            {remainingTokens >= aiCost
              ? `${aiCost} tokens per quiz · ${remainingTokens.toLocaleString()} available`
              : `Needs ${aiCost} tokens · top up to continue`}
          </Text>
        </View>
        <SmallPill label={`${aiCost}`} color={colors.accent} textColor={colors.accentForeground} />
      </Pressable>

      <Pressable
        onPress={() => router.push('/coach')}
        style={({ pressed }) => [styles.coachCard, { backgroundColor: colors.navy, opacity: pressed ? 0.9 : 1 }]}
      >
        <View style={[styles.coachIcon, { backgroundColor: colors.primary }]}>
          <Feather name="mic" size={17} color={colors.white} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.coachTitle}>Talk to your study coach</Text>
          <Text style={styles.coachMeta}>Ask about your performance or get a private study tour</Text>
        </View>
        <Feather name="arrow-up-right" size={18} color={colors.white} />
      </Pressable>

      {homeError ? (
        <Pressable onPress={() => refetchHome()} style={[styles.retryButton, { borderColor: colors.border }]}>
          <Text style={[styles.retryText, { color: colors.primary }]}>Retry loading home data</Text>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 21 },
  headerCopy: { flex: 1 },
  eyebrow: { fontFamily: 'Inter_500Medium', fontSize: 13 },
  greeting: { fontFamily: 'Inter_700Bold', fontSize: 23, marginTop: 3 },
  contextRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 7 },
  contextDot: { width: 6, height: 6, borderRadius: 3 },
  contextText: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 10 },
  notificationButton: { width: 40, height: 40, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  notificationDot: { position: 'absolute', width: 8, height: 8, borderRadius: 4, right: 9, top: 8, borderWidth: 2 },
  profileButton: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  profileInitial: { fontFamily: 'Inter_700Bold', fontSize: 17 },
  profileStatus: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, position: 'absolute', right: 1, bottom: 1 },
  heroCard: { minHeight: 198, borderRadius: 24, padding: 20, flexDirection: 'row', overflow: 'hidden', marginBottom: 14 },
  heroCopy: { flex: 1, gap: 9 },
  heroTopLine: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  heroStreak: { color: 'rgba(255,255,255,0.82)', fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  heroTitle: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 23, lineHeight: 28, marginTop: 2 },
  heroSubtitle: { color: 'rgba(255,255,255,0.78)', fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17, maxWidth: 220 },
  heroProgressTrack: { height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.24)', overflow: 'hidden', maxWidth: 200 },
  heroProgressFill: { height: '100%', borderRadius: 3, backgroundColor: '#FFFFFF' },
  heroButton: { backgroundColor: '#FFFFFF', alignSelf: 'flex-start', borderRadius: 14, paddingHorizontal: 13, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 1 },
  heroButtonText: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  heroMark: { width: 74, alignItems: 'center', justifyContent: 'center', opacity: 0.9, gap: 10 },
  heroOrb: { width: 65, height: 65, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-7deg' }] },
  heroSpark: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', position: 'absolute', right: -2, top: 38 },
  statsCard: { minHeight: 84, borderRadius: 19, borderWidth: 1, flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingHorizontal: 16, paddingVertical: 14, gap: 14 },
  streakOrb: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', shadowColor: '#EF7A0B', shadowOpacity: 0.22, shadowOffset: { width: 0, height: 8 }, shadowRadius: 14, elevation: 4 },
  statBigLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  statBigValue: { fontFamily: 'Inter_700Bold', fontSize: 23, marginTop: 4 },
  statSubText: { fontFamily: 'Inter_400Regular', fontSize: 10, marginTop: 4, maxWidth: 230 },
  continueCard: { borderRadius: 18, borderWidth: 1, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center', marginBottom: 25 },
  cardTitle: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  cardMeta: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 4, marginBottom: 9 },
  subjectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 25 },
  subjectCard: { width: '48.5%', minHeight: 112, borderRadius: 17, borderWidth: 1, padding: 13, gap: 8 },
  skeletonBadge: { width: 42, height: 42, borderRadius: 21 },
  skeletonLine: { height: 12, borderRadius: 6 },
  subjectName: { fontFamily: 'Inter_700Bold', fontSize: 13 },
  subjectCount: { fontFamily: 'Inter_400Regular', fontSize: 10 },
  smartCard: { borderRadius: 18, borderWidth: 1, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 11 },
  smartIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  coachCard: { borderRadius: 20, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 12 },
  coachIcon: { width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  coachTitle: { color: '#FFFFFF', fontFamily: 'Inter_700Bold', fontSize: 13 },
  coachMeta: { color: 'rgba(255,255,255,0.68)', fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 15, marginTop: 4 },
  retryButton: { marginTop: 16, borderWidth: 1, borderRadius: 14, paddingVertical: 12, alignItems: 'center' },
  retryText: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
});
