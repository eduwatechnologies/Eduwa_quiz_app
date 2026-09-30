import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Header, PrimaryButton, Screen } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useUpdateProfile } from '@/lib/api/hooks';
import { useColors } from '@/hooks/useColors';
import { UserProfile } from '@/lib/api/types';

export default function MyProfileScreen() {
  const colors = useColors();
  const { profile, refreshUserProfile } = useQuiz();
  const updateProfile = useUpdateProfile();
  const [profileState, setProfile] = useState<Pick<NonNullable<UserProfile>, 'name' | 'email' | 'course' | 'examYear'>>({
    name: '',
    email: '',
    course: '',
    examYear: '',
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setProfile({
        name: profile.name ?? '',
        email: profile.email ?? '',
        course: profile.course ?? '',
        examYear: profile.examYear ?? '',
      });
    }
  }, [profile]);

  const updateField = (field: keyof typeof profileState, value: string) => {
    setSaved(false);
    setProfile((current) => ({ ...current, [field]: value }));
  };

  const saveProfile = async () => {
    setSaving(true);
    setSaved(false);
    try {
      await updateProfile.mutateAsync(profileState, {
        onSuccess: () => {
          void refreshUserProfile();
          setSaved(true);
        },
      });
    } catch {
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  if (!profile) {
    return (
      <Screen scroll>
        <Header title="My profile" subtitle="Keep your details up to date" onBack={() => router.back()} />
        <View style={{ gap: 14, paddingTop: 10 }}>
          {[...Array(4)].map((_, i) => (
            <View key={i} style={[styles.shimmerField, { backgroundColor: colors.border }]} />
          ))}
        </View>
      </Screen>
    );
  }

  const displayName = profileState.name || 'Your name';

  return (
    <Screen scroll>
      <Header title="My profile" subtitle="Keep your JAMB details up to date" onBack={() => router.back()} />

      <View style={styles.profileHero}>
        <View style={[styles.avatar, { backgroundColor: colors.secondary }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{displayName.charAt(0).toUpperCase() || 'A'}</Text>
        </View>
        <View style={styles.heroCopy}>
          <Text style={[styles.heroName, { color: colors.foreground }]}>{displayName || 'Your name'}</Text>
          <Text style={[styles.heroMeta, { color: colors.mutedForeground }]}>JAMB candidate · {profileState.examYear || '—'}</Text>
        </View>
        <Feather name="edit-2" size={16} color={colors.primary} />
      </View>

      <View style={styles.form}>
        <Field label="Full name" value={profileState.name} onChangeText={(value) => updateField('name', value)} colors={colors} />
        <Field label="Email address" value={profileState.email} onChangeText={(value) => updateField('email', value)} keyboardType="email-address" colors={colors} />
        <Field label="Target course" value={profileState.course} onChangeText={(value) => updateField('course', value)} colors={colors} />
        <Field label="Exam year" value={profileState.examYear} onChangeText={(value) => updateField('examYear', value)} keyboardType="number-pad" colors={colors} />
      </View>

      <PrimaryButton title={saved ? 'Profile saved' : saving ? 'Saving…' : 'Save changes'} icon={saved ? 'check' : 'save'} onPress={saveProfile} loading={saving} disabled={saving} />
      {saved ? <Text style={[styles.savedMessage, { color: colors.primary }]}>Your profile has been updated.</Text> : null}

      <View style={[styles.noteCard, { backgroundColor: colors.muted, borderColor: colors.border }]}>
        <Feather name="shield" size={16} color={colors.primary} />
        <Text style={[styles.noteText, { color: colors.mutedForeground }]}>Your profile details are synced with your Eduwa account.</Text>
      </View>
    </Screen>
  );
}

function Field({
  label,
  value,
  onChangeText,
  keyboardType,
  colors,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  keyboardType?: 'default' | 'email-address' | 'number-pad';
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.foreground }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={label === 'Email address' ? 'none' : 'words'}
        placeholderTextColor={colors.mutedForeground}
        style={[styles.input, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.border }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  profileHero: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 16, borderRadius: 20, marginBottom: 24, backgroundColor: '#FFFFFF' },
  avatar: { width: 62, height: 62, borderRadius: 31, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'Inter_700Bold', fontSize: 25 },
  heroCopy: { flex: 1 },
  heroName: { fontFamily: 'Inter_700Bold', fontSize: 18 },
  heroMeta: { fontFamily: 'Inter_400Regular', fontSize: 11, marginTop: 5 },
  form: { gap: 15, marginBottom: 22 },
  field: { gap: 7 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  input: { minHeight: 49, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontFamily: 'Inter_400Regular', fontSize: 13 },
  savedMessage: { fontFamily: 'Inter_500Medium', fontSize: 11, textAlign: 'center', marginTop: 12 },
  noteCard: { borderWidth: 1, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 9, padding: 13, marginTop: 25 },
  noteText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 10, lineHeight: 15 },
  shimmerField: { height: 49, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, justifyContent: 'center' },
});
