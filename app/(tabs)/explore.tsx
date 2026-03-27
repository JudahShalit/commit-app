import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { daysRemaining } from '@/lib/dates';
import { useAuth } from '@/lib/auth';
import { CommitListItem, joinPublicCommit, subscribeToPublicCommits } from '@/lib/firestore/commits';

export default function DiscoverScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const [commits, setCommits] = useState<CommitListItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeToPublicCommits(
      (rows) => {
        setCommits(rows);
        setError(null);
      },
      (err) => setError(err.message)
    );
    return unsub;
  }, []);

  async function onJoin(commit: CommitListItem) {
    if (!user) {
      router.push('/(auth)/login');
      return;
    }
    if (commit.memberIds.includes(user.uid) || commit.memberCount >= 6) return;
    try {
      setJoiningId(commit.id);
      await joinPublicCommit(commit.id, user.uid);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not join');
    } finally {
      setJoiningId(null);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>DISCOVER</Text>
        <Text style={styles.headline}>Find the heat.</Text>
        <Text style={styles.sub}>Public groups — jump in, get seen, don&apos;t flake.</Text>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {commits.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Nothing public yet. Check back — or start your own.</Text>
          </View>
        ) : null}

        {commits.map((commit) => {
          const isMember = user ? commit.memberIds.includes(user.uid) : false;
          const full = commit.memberCount >= 6;
          const canJoin = user && !isMember && !full;
          const left = daysRemaining(commit.endDate);

          return (
            <View key={commit.id} style={styles.card}>
              <Pressable onPress={() => router.push(`/commit/${commit.id}`)}>
                <Text style={styles.title} numberOfLines={2}>
                  {commit.title}
                </Text>
                <View style={styles.row}>
                  <View
                    style={[
                      styles.badge,
                      commit.mode === 'savage' ? styles.badgeSavage : styles.badgeStd,
                    ]}>
                    <Text style={styles.badgeText}>{commit.mode === 'savage' ? 'Savage' : 'Standard'}</Text>
                  </View>
                  <Text style={styles.meta}>
                    {commit.memberCount}/6 · {left}d left
                  </Text>
                </View>
              </Pressable>
              <View style={styles.actions}>
                {canJoin ? (
                  <Pressable
                    disabled={joiningId === commit.id}
                    onPress={() => onJoin(commit)}
                    style={styles.join}>
                    <Text style={styles.joinText}>{joiningId === commit.id ? 'Joining…' : 'Join'}</Text>
                  </Pressable>
                ) : null}
                {user && isMember ? <Text style={styles.tag}>In this group</Text> : null}
                {full ? <Text style={styles.tag}>Full</Text> : null}
                {!user ? <Text style={styles.hint}>Sign in to join</Text> : null}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CommitColors.background },
  scroll: { paddingHorizontal: CommitSpacing.screenPadding, paddingBottom: 32, gap: 14 },
  kicker: {
    color: CommitColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 6,
  },
  headline: { color: CommitColors.text, fontSize: 26, fontWeight: '800' },
  sub: { color: CommitColors.textMuted, marginTop: 6, fontSize: 15, lineHeight: 22, marginBottom: 8 },
  card: {
    backgroundColor: CommitColors.backgroundElevated,
    borderRadius: CommitSpacing.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: CommitColors.border,
    gap: 12,
  },
  title: { color: CommitColors.text, fontSize: 17, fontWeight: '800' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeStd: { backgroundColor: 'rgba(124, 158, 255, 0.2)' },
  badgeSavage: { backgroundColor: 'rgba(230, 57, 70, 0.25)' },
  badgeText: { color: CommitColors.text, fontSize: 12, fontWeight: '800' },
  meta: { color: CommitColors.textMuted, fontSize: 13, fontWeight: '600' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  join: {
    backgroundColor: CommitColors.accent,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  joinText: { color: CommitColors.text, fontWeight: '800', fontSize: 14 },
  tag: { color: CommitColors.textDim, fontSize: 13, fontWeight: '600' },
  hint: { color: CommitColors.textDim, fontSize: 13 },
  empty: {
    padding: 18,
    borderRadius: CommitSpacing.cardRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
  },
  emptyText: { color: CommitColors.textMuted, fontSize: 15, lineHeight: 22 },
  error: { color: CommitColors.accent, fontSize: 14 },
});
