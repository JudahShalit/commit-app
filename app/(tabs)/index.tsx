import { Link } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitCard } from '@/components/commit/CommitCard';
import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { useAuth } from '@/lib/auth';
import { checkInToday } from '@/lib/firestore/daily';
import { CommitListItem, subscribeToUserCommits } from '@/lib/firestore/commits';

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const [commits, setCommits] = useState<CommitListItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const unsub = subscribeToUserCommits(
      user.uid,
      (rows) => {
        setCommits(rows);
        setError(null);
      },
      (err) => setError(err.message)
    );
    return unsub;
  }, [user]);

  const onCheckIn = useCallback(
    async (commitId: string) => {
      if (!user) return;
      try {
        await checkInToday(commitId, user.uid);
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message : 'Check-in failed';
        Alert.alert('Could not check in', message);
      }
    },
    [user]
  );

  if (!user) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <Text style={styles.loading}>Loading…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.kicker}>COMMIT</Text>
            <Text style={styles.headline}>Pressure is the product.</Text>
            <Text style={styles.sub}>Your crew sees you — or they don&apos;t.</Text>
          </View>
          <Pressable onPress={() => signOut()} hitSlop={12}>
            <Text style={styles.out}>Log out</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Link href="/commit/create" asChild>
          <Pressable style={styles.create}>
            <Text style={styles.createText}>＋ New Commit</Text>
          </Pressable>
        </Link>

        <View style={styles.sectionHead}>
          <Text style={styles.sectionTitle}>Active</Text>
          <Text style={styles.sectionMeta}>{commits.length} group{commits.length === 1 ? '' : 's'}</Text>
        </View>

        {commits.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>No commits yet</Text>
            <Text style={styles.emptyBody}>Create a group, invite people, show up daily.</Text>
          </View>
        ) : (
          commits.map((c) => (
            <CommitCard key={c.id} commit={c} currentUserId={user.uid} onCheckIn={onCheckIn} />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: CommitColors.background },
  scroll: {
    paddingHorizontal: CommitSpacing.screenPadding,
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  kicker: {
    color: CommitColors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 3,
    marginBottom: 6,
  },
  headline: {
    color: CommitColors.text,
    fontSize: 26,
    fontWeight: '800',
    lineHeight: 30,
  },
  sub: { color: CommitColors.textMuted, marginTop: 6, fontSize: 15, lineHeight: 22 },
  out: { color: CommitColors.textDim, fontSize: 14, fontWeight: '600' },
  create: {
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: CommitColors.backgroundElevated,
  },
  createText: { color: CommitColors.text, fontSize: 16, fontWeight: '700' },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 8,
  },
  sectionTitle: { color: CommitColors.text, fontSize: 18, fontWeight: '800' },
  sectionMeta: { color: CommitColors.textDim, fontSize: 13 },
  empty: {
    padding: 20,
    borderRadius: CommitSpacing.cardRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderStyle: 'dashed',
    gap: 8,
  },
  emptyTitle: { color: CommitColors.text, fontSize: 16, fontWeight: '700' },
  emptyBody: { color: CommitColors.textMuted, fontSize: 14, lineHeight: 20 },
  error: { color: CommitColors.accent, fontSize: 14 },
  loading: { color: CommitColors.textMuted, padding: 24 },
});
