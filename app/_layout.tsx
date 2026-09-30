import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Stack, useSegments, useRouter } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { QuizProvider, useQuiz } from '@/context/QuizContext';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  const segments = useSegments();
  const router = useRouter();
  const { isAuthenticated, hasSeenOnboarding, isHydrating } = useQuiz();

  useEffect(() => {
    const inAuthGroup = segments[0] === 'signin' || segments[0] === 'signup';
    const inOnboarding = segments[0] === 'onboarding';
    const inProtected = !inAuthGroup && !inOnboarding && segments[0] !== '+not-found';

    if (isHydrating) return;

    if (!isAuthenticated) {
      if (inProtected || inOnboarding) {
        router.replace('/signin');
      }
      return;
    }

    if (!hasSeenOnboarding) {
      if (inProtected || inAuthGroup) {
        router.replace({ pathname: '/onboarding/[step]', params: { step: '1' } });
      }
      return;
    }

    if (inAuthGroup || inOnboarding) {
      router.replace('/');
    }
  }, [isAuthenticated, hasSeenOnboarding, isHydrating, segments]);

  return (
    <Stack screenOptions={{ headerBackTitle: 'Back', headerShown: false }}>
      <Stack.Screen name="signin" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="onboarding/[step]" />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="subject/[subject]" />
      <Stack.Screen name="quiz/[quizId]" />
      <Stack.Screen name="tokens" />
      <Stack.Screen name="coach" />
      <Stack.Screen name="results/[attemptId]" />
      <Stack.Screen name="my-profile" />
      <Stack.Screen name="progress" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="settings" />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <QuizProvider>
            <GestureHandlerRootView>
              <KeyboardProvider>
                <RootLayoutNav />
              </KeyboardProvider>
            </GestureHandlerRootView>
          </QuizProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
