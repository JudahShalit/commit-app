import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { setOnboardingComplete } from '@/lib/onboarding';

export default function OnboardingScreen() {
  async function onGetStarted() {
    await setOnboardingComplete();
    router.replace('/(auth)/login');
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <Text style={styles.logo}>COMMIT</Text>
        <Text style={styles.headline}>Show up every day.</Text>
        <Text style={styles.body}>
          Your group sees whether you did or didn&apos;t. That&apos;s the pressure — and the point.
        </Text>
        <View style={styles.pills}>
          <Text style={styles.pill}>Daily check-ins</Text>
          <Text style={styles.pill}>Real-time visibility</Text>
          <Text style={styles.pill}>No hiding</Text>
        </View>
      </View>
      <Pressable onPress={onGetStarted} style={styles.cta}>
        <Text style={styles.ctaText}>Get started</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CommitColors.background,
    paddingHorizontal: CommitSpacing.screenPadding,
    justifyContent: 'space-between',
    paddingBottom: 32,
  },
  content: { flex: 1, justifyContent: 'center', gap: 16 },
  logo: {
    color: CommitColors.accent,
    fontSize: 14,
    letterSpacing: 4,
    fontWeight: '800',
    marginBottom: 8,
  },
  headline: {
    color: CommitColors.text,
    fontSize: 34,
    fontWeight: '800',
    lineHeight: 40,
  },
  body: {
    color: CommitColors.textMuted,
    fontSize: 17,
    lineHeight: 26,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  pill: {
    color: CommitColors.textDim,
    borderWidth: 1,
    borderColor: CommitColors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    fontSize: 13,
    overflow: 'hidden',
  },
  cta: {
    backgroundColor: CommitColors.accent,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 18,
    alignItems: 'center',
  },
  ctaText: { color: CommitColors.text, fontSize: 17, fontWeight: '700' },
});
