import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { PrimaryButton, Screen } from '@/components/AppUI';
import { useQuiz } from '@/context/QuizContext';
import { useColors } from '@/hooks/useColors';

export default function SignInScreen() {
  const colors = useColors();
  const { signIn } = useQuiz();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!email || !password) {
      setError('Please fill in both fields.');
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
    setLoading(true);
    setError('');
    try {
      const ok = await signIn(email, password);
      if (!ok) {
        setError('Invalid credentials. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen scroll style={{ paddingBottom: 24 }}>
      <View style={styles.logoWrap}>
        <LinearGradient colors={['#159A63', '#0B754A']} style={styles.logoOrb}>
          <Feather name="book-open" size={34} color="#FFFFFF" />
        </LinearGradient>
        <Text style={[styles.brandTitle, { color: colors.foreground }]}>Eduwa Quiz</Text>
        <Text style={[styles.brandSub, { color: colors.mutedForeground }]}>JAMB past questions, smart practice, and a study coach.</Text>
      </View>

      <Text style={[styles.pageTitle, { color: colors.foreground }]}>Welcome back</Text>
      <Text style={[styles.pageSub, { color: colors.mutedForeground }]}>Sign in to continue your JAMB preparation.</Text>

      <View style={styles.form}>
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
              placeholder="Enter your password"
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

        <View style={styles.rowBetween}>
          <Pressable hitSlop={8}>
            <Text style={[styles.linkText, { color: colors.primary }]}>Forgot password?</Text>
          </Pressable>
        </View>

        {error ? (
          <View style={[styles.errorCard, { backgroundColor: '#FDE9E9', borderColor: '#F3D8D8' }]}>
            <Feather name="alert-circle" size={15} color={colors.red} />
            <Text style={[styles.errorText, { color: colors.red }]}>{error}</Text>
          </View>
        ) : null}

        <PrimaryButton
          title={loading ? 'Signing in…' : 'Sign in'}
          icon={loading ? undefined : 'arrow-right'}
          onPress={handleSubmit}
          loading={loading}
        />
      </View>

      <View style={styles.dividerRow}>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <Text style={[styles.dividerText, { color: colors.mutedForeground }]}>or</Text>
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
      </View>

      <View style={styles.socialRow}>
        <Pressable style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="globe" size={18} color={colors.foreground} />
        </Pressable>
        <Pressable style={[styles.socialBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="phone" size={18} color={colors.foreground} />
        </Pressable>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.mutedForeground }]}>New to Eduwa Quiz?</Text>
        <Pressable onPress={() => router.push('/signup')}>
          <Text style={[styles.footerLink, { color: colors.primary }]}>Create an account</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logoWrap: { alignItems: 'center', paddingTop: 18, marginBottom: 26 },
  logoOrb: { width: 78, height: 78, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  brandTitle: { fontFamily: 'Inter_700Bold', fontSize: 21, marginTop: 14 },
  brandSub: { fontFamily: 'Inter_400Regular', fontSize: 11, maxWidth: 260, textAlign: 'center', marginTop: 5, lineHeight: 16 },
  pageTitle: { fontFamily: 'Inter_700Bold', fontSize: 26, justifyContent: 'center' },
  pageSub: { fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 5, marginBottom: 22 , justifyContent:"center"},
  form: { gap: 14 },
  field: { gap: 6 },
  label: { fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  inputWrap: { minHeight: 50, borderRadius: 15, borderWidth: 1, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 9 },
  input: { flex: 1, fontFamily: 'Inter_400Regular', fontSize: 13 },
  rowBetween: { flexDirection: 'row', justifyContent: 'flex-end' },
  linkText: { fontFamily: 'Inter_600SemiBold', fontSize: 11 },
  errorCard: { borderWidth: 1, borderRadius: 14, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 8 },
  errorText: { fontFamily: 'Inter_500Medium', fontSize: 11, flex: 1 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 },
  divider: { flex: 1, height: 1 },
  dividerText: { fontFamily: 'Inter_500Medium', fontSize: 11 },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: 12 },
  socialBtn: { width: 52, height: 48, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 28 },
  footerText: { fontFamily: 'Inter_400Regular', fontSize: 12 },
  footerLink: { fontFamily: 'Inter_700Bold', fontSize: 12 },
});
