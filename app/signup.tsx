import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton, Screen } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useColors } from '@/hooks/useColors';
import { ApiError } from '@/lib/api';

const courseOptions = [
  'Medicine and Surgery',
  'Engineering',
  'Law',
  'Computer Science',
  'Economics',
  'Accounting',
  'Pharmacy',
  'Nursing',
  'Other',
];

const examYears = ['2025', '2026', '2027', '2028'];

export default function SignUpScreen() {
  const colors = useColors();
  const { signUp } = useQuiz();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [course, setCourse] = useState(courseOptions[0]);
  const [showCoursePicker, setShowCoursePicker] = useState(false);
  const [examYear, setExamYear] = useState('2026');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [agree, setAgree] = useState(false);

  const handleSubmit = async () => {
    if (!name || !email || !password || !confirmPassword || !course || !examYear) {
      setError('Please fill in all fields.');
      return;
    }
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agree) {
      setError('Please agree to the terms to continue.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const ok = await signUp(name.trim(), email, password, confirmPassword, course, examYear);
      if (ok) {
        router.replace({ pathname: '/onboarding/[step]', params: { step: '1' } });
      } else {
        setError('Could not create account. Please try again.');
      }
    } catch (err) {
      if (ApiError.isApiError(err)) {
        const details = err.details as { message?: string }[] | undefined;
        setError(details?.[0]?.message || err.message || 'Could not create account. Please try again.');
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll={false} style={{ paddingBottom: 0 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 36 }}>
        <View style={styles.logoWrap}>
          <LinearGradient colors={['#159A63', '#0B754A']} style={styles.logoOrb}>
            <Feather name="book-open" size={30} color="#FFFFFF" />
          </LinearGradient>
          <Text style={[styles.pageTitle, { color: colors.foreground }]}>Create your account</Text>
          <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>Start your JAMB preparation today.</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Full name</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="user" size={16} color={colors.mutedForeground} />
              <TextInput
                value={name}
                onChangeText={(value) => { setName(value); setError(''); }}
                placeholder="e.g. Ayesha Rahman"
                placeholderTextColor={colors.mutedForeground}
                autoCapitalize="words"
                style={[styles.input, { color: colors.foreground }]}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Email address</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="mail" size={16} color={colors.mutedForeground} />
              <TextInput
                value={email}
                onChangeText={(value) => { setEmail(value); setError(''); }}
                placeholder="you@example.com"
                placeholderTextColor={colors.mutedForeground}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.foreground }]}
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Password</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="lock" size={16} color={colors.mutedForeground} />
              <TextInput
                value={password}
                onChangeText={(value) => { setPassword(value); setError(''); }}
                placeholder="At least 6 characters"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.foreground }]}
              />
              <Pressable onPress={() => setShowPassword((value) => !value)} hitSlop={8}>
                <Feather name={showPassword ? 'eye-off' : 'eye'} size={16} color={colors.mutedForeground} />
              </Pressable>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Confirm password</Text>
            <View style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="shield" size={16} color={colors.mutedForeground} />
              <TextInput
                value={confirmPassword}
                onChangeText={(value) => { setConfirmPassword(value); setError(''); }}
                placeholder="Re-enter your password"
                placeholderTextColor={colors.mutedForeground}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                style={[styles.input, { color: colors.foreground }]}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.half, styles.field]}>
              <Text style={[styles.label, { color: colors.foreground }]}>Exam year</Text>
              <View style={styles.chipRow}>
                {examYears.map((year) => (
                  <Pressable
                    key={year}
                    onPress={() => setExamYear(year)}
                    style={[styles.chip, { backgroundColor: examYear === year ? colors.primary : colors.card, borderColor: examYear === year ? colors.primary : colors.border }]}
                  >
                    <Text style={[styles.chipText, { color: examYear === year ? colors.primaryForeground : colors.mutedForeground }]}>{year}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.foreground }]}>Target course</Text>
            <Pressable
              onPress={() => setShowCoursePicker((value) => !value)}
              style={[styles.inputWrap, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <Feather name="award" size={16} color={colors.mutedForeground} />
              <Text style={[styles.selectText, { color: course ? colors.foreground : colors.mutedForeground }]} numberOfLines={1}>
                {course || 'Select a course'}
              </Text>
              <Feather name={showCoursePicker ? 'chevron-up' : 'chevron-down'} size={16} color={colors.mutedForeground} />
            </Pressable>
            {showCoursePicker ? (
              <View style={[styles.picker, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {courseOptions.map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => { setCourse(option); setShowCoursePicker(false); }}
                    style={[styles.option, (course === option) && { backgroundColor: colors.secondary }]}
                  >
                    <Text style={[styles.optionText, { color: course === option ? colors.primary : colors.foreground }]}>{option}</Text>
                    {course === option ? <Feather name="check" size={14} color={colors.primary} /> : null}
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>

          <Pressable onPress={() => setAgree((value) => !value)} style={styles.agreeRow} hitSlop={8}>
            <View style={[styles.checkbox, { borderColor: colors.border, backgroundColor: agree ? colors.primary : colors.card }]}>
              {agree ? <Feather name="check" size={13} color={colors.primaryForeground} /> : null}
            </View>
            <Text style={[styles.agreeText, { color: colors.mutedForeground }]}>
              I agree to the <Text style={{ color: colors.primary, fontFamily: 'Inter_700Bold' }}>Terms of Service</Text> and <Text style={{ color: colors.primary, fontFamily: 'Inter_700Bold' }}>Privacy Policy</Text>.
            </Text>
          </Pressable>

          {error ? (
            <View style={[styles.errorCard, { backgroundColor: '#FDE9E9', borderColor: '#F3D8D8' }]}>
              <Feather name="alert-circle" size={15} color={colors.red} />
              <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title={loading ? 'Creating account…' : 'Create account'}
            icon={loading ? undefined : 'arrow-right'}
            onPress={handleSubmit}
            loading={loading}
          />
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.mutedForeground }]}>Already have an account?</Text>
          <Pressable onPress={() => router.replace('/signin')}>
            <Text style={[styles.footerLink, { color: colors.primary }]}>Sign in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoWrap: { alignItems: 'center', paddingTop: 10, marginBottom: 22 },
  logoOrb: { width: 68, height: 68, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  pageTitle: { fontFamily: 'Inter_700Bold', fontSize: 24, marginTop: 12 },
  pageSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 5 },
  form: { gap: 13 },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  field: { gap: 6 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  inputWrap: { minHeight: 49, borderRadius: 15, borderWidth: 1, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9 },
  input: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 13 },
  selectText: { flex: 1, fontFamily: 'Inter_500Medium', fontSize: 13 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minWidth: 54, minHeight: 38, borderRadius: 12, borderWidth: 1, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontFamily: 'Inter_700Bold', fontSize: 11 },
  picker: { marginTop: 6, borderWidth: 1, borderRadius: 15, overflow: 'hidden' },
  option: { minHeight: 42, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  optionText: { fontFamily: 'Inter_500Medium', fontSize: 12 },
  agreeRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 2, marginBottom: 2 },
  checkbox: { width: 20, height: 20, borderRadius: 7, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  agreeText: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 17 },
  errorCard: { borderWidth: 1, borderRadius: 14, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 8 },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 11, flex: 1 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 24 },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  footerLink: { fontFamily: 'Inter_700Bold', fontSize: 12 },
});
