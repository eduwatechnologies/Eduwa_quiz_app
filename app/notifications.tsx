import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Header, IconBadge, Screen } from '@/components/AppUI';
import {
  useNotificationPreferences,
  useUpdateNotificationPreferences,
  useNotifications,
  useMarkAllRead,
} from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';

export default function NotificationsScreen() {
  const colors = useColors();
  const {
    data: preferences,
    isPending: prefsLoading,
    refetch: refetchPrefs,
  } = useNotificationPreferences();
  const updatePrefs = useUpdateNotificationPreferences();
  const { data: notifications, isPending: notifLoading, refetch: refetchNotifs } = useNotifications();
  const markAllRead = useMarkAllRead();

  const hasUnread = notifications?.hasUnread ?? false;

  if (prefsLoading || !preferences) {
    return (
      <Screen scroll>
        <Header title="Notifications" subtitle="Choose what keeps your preparation on track" onBack={() => router.back()} />
        <View style={{ gap: 16, paddingTop: 10 }}>
          {[...Array(4)].map((_, i) => (
            <View key={i} style={[styles.prefShimmer, { backgroundColor: colors.border }]}>
              <View style={[styles.prefShimmerIcon, { backgroundColor: colors.muted }]} />
              <View style={{ flex: 1, gap: 3 }}>
                <View style={[styles.shimmerLine, { backgroundColor: colors.muted, width: '40%' }]} />
                <View style={[styles.shimmerLine, { backgroundColor: colors.muted, width: '80%' }]} />
              </View>
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  const toggle = (key: keyof typeof preferences) => {
    const next: Record<string, unknown> = {
      dailyReminder: preferences.dailyReminder,
      streakAlerts: preferences.streakAlerts,
      weeklySummary: preferences.weeklySummary,
      examCountdown: preferences.examCountdown,
      reminderTime: preferences.reminderTime,
      timezone: preferences.timezone,
      pushDeviceTokens: preferences.pushDeviceTokens,
    };
    next[key] = !next[key];
    updatePrefs.mutate(next as Parameters<typeof updatePrefs.mutate>[0], {
      onSuccess: () => refetchPrefs(),
    });
  };

  const handleMarkAllRead = () => {
    markAllRead.mutate(undefined, {
      onSuccess: () => refetchNotifs(),
    });
  };

  return (
    <Screen scroll>
      <Header
        title="Notifications"
        subtitle="Choose what keeps your preparation on track"
        onBack={() => router.back()}
        right={
          hasUnread ? (
            <Pressable onPress={handleMarkAllRead} accessibilityLabel="Mark all notifications as read">
              <Text style={[styles.readAction, { color: colors.primary }]}>Mark read</Text>
            </Pressable>
          ) : undefined
        }
      />

      <View style={[styles.preferenceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Practice reminders</Text>
        <PreferenceRow
          icon="sun"
          title="Daily practice reminder"
          caption="A gentle nudge to complete your daily goal"
          value={preferences.dailyReminder}
          onValueChange={() => toggle('dailyReminder')}
        />
        <PreferenceRow
          icon="zap"
          title="Streak alerts"
          caption="Celebrate progress and protect your current streak"
          value={preferences.streakAlerts}
          onValueChange={() => toggle('streakAlerts')}
        />
        <PreferenceRow
          icon="bar-chart-2"
          title="Weekly progress summary"
          caption="Get a short review of your practice each week"
          value={preferences.weeklySummary}
          onValueChange={() => toggle('weeklySummary')}
        />
        <PreferenceRow
          icon="calendar"
          title="Exam countdown"
          caption="Stay aware of the time left before JAMB 2026"
          value={preferences.examCountdown}
          onValueChange={() => toggle('examCountdown')}
        />
      </View>

      <View style={styles.recentHeading}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Recent notifications</Text>
        {hasUnread ? <View style={[styles.unreadDot, { backgroundColor: colors.red }]} /> : null}
      </View>

      {notifLoading ? (
        <View style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.primary} style={{ padding: 20 }} />
        </View>
      ) : !notifications?.items?.length ? (
        <View style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No notifications yet.</Text>
        </View>
      ) : (
        <View style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {notifications.items.map((notification, index) => {
            // `colors` also carries a numeric `radius` token, so drop it before
            // resolving the API's colorKey against the string color tokens.
            const { radius: _radius, ...colorTokens } = colors;
            const iconColor = colorTokens[notification.colorKey as keyof typeof colorTokens] ?? colors.primary;
            return (
              <View
                key={notification.id}
                style={[
                  styles.notificationRow,
                  index < notifications.items.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 },
                ]}
              >
                <IconBadge icon={notification.icon} color={iconColor} size={38} />
                <View style={styles.notificationCopy}>
                  <Text style={[styles.notificationTitle, { color: colors.foreground }]}>{notification.title}</Text>
                  <Text style={[styles.notificationText, { color: colors.mutedForeground }]}>{notification.text}</Text>
                </View>
                <Text style={[styles.notificationTime, { color: colors.mutedForeground }]}>{notification.time}</Text>
              </View>
            );
          })}
        </View>
      )}
    </Screen>
  );
}

function PreferenceRow({
  icon,
  title,
  caption,
  value,
  onValueChange,
}: {
  icon: React.ComponentProps<typeof Feather>['name'];
  title: string;
  caption: string;
  value: boolean;
  onValueChange: () => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.preferenceRow}>
      <IconBadge icon={icon} color={colors.primary} size={36} />
      <View style={styles.preferenceCopy}>
        <Text style={[styles.preferenceTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.preferenceCaption, { color: colors.mutedForeground }]}>{caption}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.border, true: colors.secondary }} thumbColor={value ? colors.primary : colors.mutedForeground} />
    </View>
  );
}

const styles = StyleSheet.create({
  readAction: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  prefShimmer: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 17, borderBottomWidth: 1 },
  prefShimmerIcon: { width: 36, height: 36, borderRadius: 18 },
  shimmerLine: { height: 12, borderRadius: 4 },
  preferenceCard: { borderWidth: 1, borderRadius: 19, padding: 14, marginBottom: 25 },
  sectionTitle: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  preferenceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 17 },
  preferenceCopy: { flex: 1, gap: 4 },
  preferenceTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  preferenceCaption: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14 },
  recentHeading: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 12 },
  unreadDot: { width: 7, height: 7, borderRadius: 4 },
  recentCard: { borderWidth: 1, borderRadius: 19, paddingHorizontal: 13 },
  notificationRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14 },
  notificationCopy: { flex: 1, gap: 4 },
  notificationTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  notificationText: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14 },
  notificationTime: { fontFamily: 'Inter_400Regular', fontSize: 9, alignSelf: 'flex-start', marginTop: 3 },
  emptyText: { fontFamily: 'Inter_500Medium', fontSize: 12, textAlign: 'center', paddingVertical: 24 },
});
