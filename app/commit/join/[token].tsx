import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { useAuth } from '@/lib/auth';
import {
  getJoinLinkPreview,
  joinPrivateCommitWithToken,
  JoinLinkPreview,
} from '@/lib/firestore/commits';

export default function InviteAcceptScreen() {
  const { token } = useLocalSearchParams<{ token: string }>();
  const { user } = useAuth();
  const [preview, setPreview] = useState<JoinLinkPreview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token || typeof token !== 'string') return;
    let cancelled = false;
    (async () => {
      try {
        const p = await getJoinLinkPreview(token);
        if (!cancelled) {
          setPreview(p);
          setError(null);
        }
      } catch (e: unknown) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Failed to load invite');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token]);

  async function onAccept() {
    if (!token || typeof token !== 'string') return;
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    try {
      setSubmitting(true);
      await joinPrivateCommitWithToken(token);
      const p = await getJoinLinkPreview(token);
      if (p?.commitId) {
        router.replace(`/commit/${p.commitId}`);
      } else {
        router.replace('/(tabs)');
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Could not join';
      Alert.alert('Join failed', message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!token || typeof token !== 'string') {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.muted}>Invalid invite link.</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.muted}>Loading invite…</Text>
      </SafeAreaView>
    );
  }

  if (error || !preview) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.error}>{error ?? 'Invite not found.'}</Text>
      </SafeAreaView>
    );
  }

  const savage = preview.mode === 'savage';
  const full = preview.memberCount >= preview.maxMembers;

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>INVITE</Text>
        <Text style={styles.title}>You&apos;re invited</Text>
        <Text style={styles.goal}>{preview.title}</Text>
        <Text style={styles.meta}>Ends {preview.endDate}</Text>
        <Text style={styles.meta}>
          {preview.memberCount} / {preview.maxMembers} members
        </Text>

        {savage ? (
          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerTitle}>Savage Mode</Text>
            <Text style={styles.disclaimerBody}>
              Aggressive notifications and call-outs. Accept to agree.
            </Text>
          </View>
        ) : (
          <View style={styles.disclaimer}>
            <Text style={styles.disclaimerBody}>
              Accountability notifications from this group. Tap accept to join.
            </Text>
          </View>
        )}

        {!user ? (
          <Pressable onPress={() => router.push('/(auth)/login')} style={styles.primary}>
            <Text style={styles.primaryText}>Sign in to accept</Text>
          </Pressable>
        ) : (
          <Pressable disabled={submitting || full} onPress={onAccept} style={styles.primary}>
            <Text style={styles.primaryText}>
              {submitting ? 'Joining…' : full ? 'Group is full' : 'Accept & join'}
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CommitColors.background },
  centered: {
    flex: 1,
    backgroundColor: CommitColors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: { padding: CommitSpacing.screenPadding, paddingBottom: 40, gap: 10 },
  kicker: {
    color: CommitColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 4,
  },
  title: { color: CommitColors.text, fontSize: 24, fontWeight: '900' },
  goal: { color: CommitColors.text, fontSize: 18, fontWeight: '700', marginTop: 4 },
  meta: { color: CommitColors.textMuted, fontSize: 15 },
  disclaimer: {
    marginTop: 8,
    padding: 14,
    borderRadius: CommitSpacing.cardRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
    backgroundColor: CommitColors.backgroundElevated,
    gap: 8,
  },
  disclaimerTitle: { color: CommitColors.text, fontSize: 16, fontWeight: '800' },
  disclaimerBody: { color: CommitColors.textMuted, fontSize: 14, lineHeight: 20 },
  primary: {
    marginTop: 12,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: CommitColors.accent,
  },
  primaryText: { color: CommitColors.text, fontSize: 16, fontWeight: '800' },
  muted: { color: CommitColors.textMuted, fontSize: 15 },
  error: { color: CommitColors.accent, fontSize: 15, textAlign: 'center' },
});
