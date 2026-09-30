import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Header, IconBadge, Screen } from '@/components/AppUI';
import { useSettings, useUpdateSettings } from '@/lib/api/hooks';
import { UpdateSettingsRequest } from '@/lib/api/types';
import { useColors } from '@/hooks/useColors';

export default function SettingsScreen() {
  const colors = useColors();
  const { data: settings, isPending, refetch } = useSettings();
  const updateSettings = useUpdateSettings();

  if (isPending || !settings) {
    return (
      <Screen scroll>
        <Header title="Settings" subtitle="Make the app work your way" onBack={() => router.back()} />
        <View style={{ gap: 14 }}>
          {[...Array(4)].map((_, i) => (
            <View key={i} style={[styles.shimmerCard, { backgroundColor: colors.border }]}>
              <View style={[styles.shimmerLine, { backgroundColor: colors.muted, width: '40%' }]} />
              <View style={[styles.shimmerLine, { backgroundColor: colors.muted, marginTop: 6, width: '80%' }]} />
            </View>
          ))}
        </View>
      </Screen>
    );
  }

  const updateField = (changes: UpdateSettingsRequest) => {
    updateSettings.mutate(changes, {
      onSuccess: () => refetch(),
      onError: () => {},
    });
  };

  return (
    <Screen scroll>
      <Header title="Settings" subtitle="Make the app work your way" onBack={() => router.back()} />

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>STUDY EXPERIENCE</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow
          icon="volume-2"
          title="Sound effects"
          caption="Hear feedback as you answer questions"
          value={settings.soundEffects}
          onValueChange={(value) => updateField({ soundEffects: value })}
        />
        <SettingRow
          icon="smartphone"
          title="Haptic feedback"
          caption="Use a small vibration for key actions"
          value={settings.haptics}
          onValueChange={(value) => updateField({ haptics: value })}
        />
        <SettingRow
          icon="zap"
          title="Reduced motion"
          caption="Use simpler animations throughout the app"
          value={settings.reducedMotion}
          onValueChange={(value) => updateField({ reducedMotion: value })}
        />
      </View>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CONTENT</Text>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <SettingRow
          icon="grid"
          title="Sponsored study resources"
          caption="Show free study-resource recommendations"
          value={settings.sponsoredContent}
          onValueChange={(value) => updateField({ sponsoredContent: value })}
        />
      </View>

      <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>DAILY TARGET</Text>
      <View style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.goalIcon, { backgroundColor: colors.secondary }]}>
          <Feather name="target" size={17} color={colors.primary} />
        </View>
        <View style={styles.goalCopy}>
          <Text style={[styles.goalTitle, { color: colors.foreground }]}>Questions per day</Text>
          <Text style={[styles.goalCaption, { color: colors.mutedForeground }]}>Choose a goal that feels achievable.</Text>
        </View>
        <View style={styles.goalOptions}>
          {[10, 20, 30].map((goal) => {
            const selected = settings.dailyGoal === goal;
            return (
              <Pressable key={goal} onPress={() => updateField({ dailyGoal: goal as 10 | 20 | 30 })} style={[styles.goalOption, { backgroundColor: selected ? colors.primary : colors.muted }]}>
                <Text style={[styles.goalOptionText, { color: selected ? colors.primaryForeground : colors.mutedForeground }]}>{goal}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={[styles.versionCard, { backgroundColor: colors.muted }]}>
        <IconBadge icon="info" color={colors.primary} size={32} />
        <View style={styles.versionCopy}>
          <Text style={[styles.versionTitle, { color: colors.foreground }]}>Eduwa Quiz</Text>
          <Text style={[styles.versionText, { color: colors.mutedForeground }]}>{settings.appVersion} · Content v{settings.contentVersion}</Text>
        </View>
      </View>
    </Screen>
  );
}

function SettingRow({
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
  onValueChange: (value: boolean) => void;
}) {
  const colors = useColors();
  return (
    <View style={styles.settingRow}>
      <IconBadge icon={icon} color={colors.primary} size={36} />
      <View style={styles.settingCopy}>
        <Text style={[styles.settingTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.settingCaption, { color: colors.mutedForeground }]}>{caption}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: colors.border, true: colors.secondary }} thumbColor={value ? colors.primary : colors.mutedForeground} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionLabel: { fontFamily: 'Inter_700Bold', fontSize: 10, letterSpacing: 0.8, marginBottom: 9, marginTop: 4 },
  card: { borderWidth: 1, borderRadius: 19, padding: 14, marginBottom: 24 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4, minHeight: 61 },
  settingCopy: { flex: 1, gap: 4 },
  settingTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  settingCaption: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14 },
  goalCard: { borderWidth: 1, borderRadius: 19, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  goalIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  goalCopy: { flex: 1, gap: 4 },
  goalTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  goalCaption: { fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 14 },
  goalOptions: { gap: 5 },
  goalOption: { width: 31, height: 27, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  goalOptionText: { fontFamily: 'Inter_700Bold', fontSize: 10 },
  versionCard: { borderRadius: 17, padding: 13, flexDirection: 'row', alignItems: 'center', gap: 9 },
  versionCopy: { flex: 1, gap: 3 },
  versionTitle: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  versionText: { fontFamily: 'Inter_400Regular', fontSize: 9, lineHeight: 13 },
  shimmerCard: { borderRadius: 19, padding: 14, marginBottom: 14 },
  shimmerLine: { height: 14, borderRadius: 4 },
});
