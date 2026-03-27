import { Link } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { useAuth } from '@/lib/auth';

export default function SignupScreen() {
  const { signUpWithEmail } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    try {
      setSubmitting(true);
      await signUpWithEmail(email, password);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Failed to sign up';
      Alert.alert('Sign up failed', message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Text style={styles.kicker}>COMMIT</Text>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.sub}>Get a crew. Get seen. Don&apos;t disappear.</Text>

      <View style={styles.form}>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          inputMode="email"
          keyboardType="email-address"
          placeholder="Email"
          placeholderTextColor={CommitColors.textDim}
          style={styles.input}
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          autoCapitalize="none"
          autoComplete="password"
          placeholder="Password (min 6 chars)"
          placeholderTextColor={CommitColors.textDim}
          secureTextEntry
          style={styles.input}
          value={password}
          onChangeText={setPassword}
        />

        <Pressable disabled={submitting} onPress={onSubmit} style={styles.primary}>
          <Text style={styles.primaryText}>{submitting ? 'Creating…' : 'Sign up'}</Text>
        </Pressable>

        <Link href="/(auth)/login" asChild>
          <Pressable style={styles.linkWrap}>
            <Text style={styles.link}>Back to login</Text>
          </Pressable>
        </Link>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CommitColors.background,
    paddingHorizontal: CommitSpacing.screenPadding,
    justifyContent: 'center',
    gap: 10,
  },
  kicker: {
    color: CommitColors.accent,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 4,
    marginBottom: 4,
  },
  title: { color: CommitColors.text, fontSize: 28, fontWeight: '900' },
  sub: { color: CommitColors.textMuted, fontSize: 15, marginBottom: 20 },
  form: { gap: 12 },
  input: {
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 16,
    color: CommitColors.text,
    backgroundColor: CommitColors.backgroundElevated,
  },
  primary: {
    marginTop: 8,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: CommitColors.accent,
  },
  primaryText: { color: CommitColors.text, fontSize: 16, fontWeight: '800' },
  linkWrap: { alignItems: 'center', paddingVertical: 12 },
  link: { color: CommitColors.textMuted, fontSize: 15, fontWeight: '600' },
});
