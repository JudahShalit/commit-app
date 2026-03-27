import Constants from 'expo-constants';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { useAuth } from '@/lib/auth';

export default function ProfileScreen() {
  const { user, signOut } = useAuth();

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.kicker}>YOU</Text>
        <Text style={styles.title}>Profile</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Signed in as</Text>
        <Text style={styles.email}>{user?.email ?? '—'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Build</Text>
        <Text style={styles.meta}>{Constants.expoConfig?.name ?? 'Commit'} · v1</Text>
      </View>

      <Pressable style={styles.signOut} onPress={() => signOut()}>
        <Text style={styles.signOutText}>Log out</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: CommitColors.background,
    paddingHorizontal: CommitSpacing.screenPadding,
    gap: 16,
  },
  header: { marginBottom: 8 },
  kicker: {
    color: CommitColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 6,
  },
  title: { color: CommitColors.text, fontSize: 28, fontWeight: '800' },
  card: {
    backgroundColor: CommitColors.backgroundElevated,
    borderRadius: CommitSpacing.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: CommitColors.border,
    gap: 6,
  },
  label: { color: CommitColors.textDim, fontSize: 13, fontWeight: '600' },
  email: { color: CommitColors.text, fontSize: 17, fontWeight: '700' },
  meta: { color: CommitColors.textMuted, fontSize: 15 },
  signOut: {
    marginTop: 8,
    borderRadius: CommitSpacing.buttonRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
    paddingVertical: 16,
    alignItems: 'center',
  },
  signOutText: { color: CommitColors.text, fontSize: 16, fontWeight: '700' },
});
