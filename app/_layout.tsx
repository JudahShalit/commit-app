import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { CommitColors } from '@/constants/commit-theme';

import { AuthProvider, useAuth } from '@/lib/auth';
import { getOnboardingComplete } from '@/lib/onboarding';

export const unstable_settings = {
  anchor: '(tabs)',
};

const CommitNavigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: CommitColors.accent,
    background: CommitColors.background,
    card: CommitColors.backgroundElevated,
    text: CommitColors.text,
    border: CommitColors.border,
    notification: CommitColors.accent,
  },
};

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ThemeProvider value={CommitNavigationTheme}>
          <RootNavigator />
          <StatusBar style="light" />
        </ThemeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const { user, initializing } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null);

  useEffect(() => {
    getOnboardingComplete().then(setOnboardingDone);
  }, [segments]);

  const bootstrapping = initializing || onboardingDone === null;

  useEffect(() => {
    if (bootstrapping) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';
    const isInviteJoinRoute = segments[0] === 'commit' && segments[1] === 'join';

    if (!onboardingDone && !isInviteJoinRoute && !inOnboarding) {
      router.replace('/(onboarding)');
      return;
    }

    if (!user && !inAuthGroup && !isInviteJoinRoute && !inOnboarding) {
      router.replace('/(auth)/login');
      return;
    }
    if (user && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [bootstrapping, onboardingDone, router, segments, user]);

  const stack = useMemo(
    () => (
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="commit" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
    ),
    []
  );

  if (bootstrapping) {
    return <View style={{ flex: 1, backgroundColor: CommitColors.background }} />;
  }

  return stack;
}
