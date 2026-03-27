import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { daysRemaining, getLocalDateKey } from '@/lib/dates';
import { useAuth } from '@/lib/auth';
import { commitDetailDeepLink, inviteDeepLink } from '@/lib/links';
import {
  CommitDetail,
  joinPublicCommit,
  subscribeToCommit,
} from '@/lib/firestore/commits';
import {
  checkInToday,
  DailyCheckDoc,
  DailyLogEntry,
  getLatestRunningStreak,
  subscribeDailyChecksForDate,
  subscribeTodayLogs,
} from '@/lib/firestore/daily';
import { getUserDisplayName } from '@/lib/firestore/users';

function todayEmoji(status: DailyCheckDoc | undefined): string {
  if (!status) return '⏳';
  if (status.status === 'complete') return '✅';
  if (status.status === 'missed') return '❌';
  return '⏳';
}

export default function CommitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const today = useMemo(() => getLocalDateKey(), []);
  const [commit, setCommit] = useState<CommitDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [checks, setChecks] = useState<DailyCheckDoc[]>([]);
  const [logs, setLogs] = useState<DailyLogEntry[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [streaks, setStreaks] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    const unsub = subscribeToCommit(
      id,
      (c) => {
        setCommit(c);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err.message);
        setCommit(null);
        setLoading(false);
      }
    );
    return unsub;
  }, [id]);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    const u1 = subscribeDailyChecksForDate(
      id,
      today,
      (rows) => setChecks(rows),
      () => setChecks([])
    );
    const u2 = subscribeTodayLogs(
      id,
      today,
      (rows) => setLogs(rows),
      () => setLogs([])
    );
    return () => {
      u1();
      u2();
    };
  }, [id, today]);

  useEffect(() => {
    if (!commit) return;
    let cancelled = false;
    (async () => {
      const map: Record<string, string> = {};
      const sm: Record<string, number> = {};
      for (const uid of commit.memberIds) {
        map[uid] = await getUserDisplayName(uid);
        sm[uid] = await getLatestRunningStreak(commit.id, uid);
      }
      if (!cancelled) {
        setNames(map);
        setStreaks(sm);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [commit]);

  const isMember = useMemo(() => {
    if (!user || !commit) return false;
    return commit.memberIds.includes(user.uid);
  }, [commit, user]);

  const myCheck = useMemo(() => checks.find((c) => c.userId === user?.uid), [checks, user?.uid]);
  const needsCheckIn = isMember && myCheck?.status !== 'complete';

  const remaining = commit ? daysRemaining(commit.endDate) : 0;

  const onCheckIn = useCallback(async () => {
    if (!user || !id) return;
    try {
      await checkInToday(id, user.uid);
    } catch (e: unknown) {
      Alert.alert('Check-in failed', e instanceof Error ? e.message : 'Unknown error');
    }
  }, [id, user]);

  async function onJoinPublic() {
    if (!user || !id) return;
    try {
      setJoining(true);
      await joinPublicCommit(id, user.uid);
    } catch (e: unknown) {
      Alert.alert('Join failed', e instanceof Error ? e.message : 'Could not join');
    } finally {
      setJoining(false);
    }
  }

  async function onShare() {
    if (!commit || !id) return;
    const publicUrl = commitDetailDeepLink(id);
    const message =
      commit.isPublic || !commit.inviteToken
        ? `Join my Commit: ${commit.title}\n${publicUrl}`
        : `Private Commit invite: ${commit.title}\n${inviteDeepLink(commit.inviteToken)}`;
    try {
      await Share.share({ message, url: publicUrl });
    } catch {
      // dismissed
    }
  }

  if (!id || typeof id !== 'string') {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.muted}>Missing commit.</Text>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator color={CommitColors.accent} size="large" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <Text style={styles.muted}>Private groups need an invite link.</Text>
      </SafeAreaView>
    );
  }

  if (!commit) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.muted}>Not found.</Text>
      </SafeAreaView>
    );
  }

  const canJoinPublic =
    user && commit.isPublic && !isMember && commit.memberCount < 6;

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View
              style={[
                styles.modePill,
                commit.mode === 'savage' ? styles.modeSavage : styles.modeStandard,
              ]}>
              <Text style={styles.modeText}>{commit.mode === 'savage' ? 'Savage' : 'Standard'}</Text>
            </View>
            <Text style={styles.count}>{remaining} days left</Text>
          </View>
          <Text style={styles.title}>{commit.title}</Text>
        </View>

        {needsCheckIn ? (
          <Pressable onPress={onCheckIn} style={styles.checkIn}>
            <Text style={styles.checkInText}>CHECK IN</Text>
            <Text style={styles.checkInSub}>Tap to log today — your group is watching.</Text>
          </Pressable>
        ) : null}

        {canJoinPublic ? (
          <Pressable disabled={joining} onPress={onJoinPublic} style={styles.join}>
            <Text style={styles.joinText}>{joining ? 'Joining…' : 'Join this group'}</Text>
          </Pressable>
        ) : null}

        <Text style={styles.section}>Members</Text>
        {commit.memberIds.map((uid) => {
          const c = checks.find((x) => x.userId === uid);
          const streak =
            c?.status === 'complete' && typeof c.runningStreak === 'number'
              ? c.runningStreak
              : streaks[uid] ?? 0;
          return (
            <View key={uid} style={styles.memberRow}>
              <View style={styles.memberLeft}>
                <Text style={styles.memberName}>{user?.uid === uid ? 'You' : names[uid] ?? '…'}</Text>
                <Text style={styles.streak}>
                  {streak > 0 ? `${streak} day streak 🔥` : 'Start a streak'}
                </Text>
              </View>
              <Text style={styles.todayEmoji}>{todayEmoji(c)}</Text>
            </View>
          );
        })}

        <Text style={styles.section}>Today&apos;s feed</Text>
        {logs.length === 0 ? (
          <Text style={styles.feedEmpty}>No logs yet today. Be first — or call someone out.</Text>
        ) : (
          logs.map((log) => (
            <View key={log.id} style={styles.feedItem}>
              <Text style={styles.feedName}>{names[log.userId] ?? 'Member'}</Text>
              <Text style={styles.feedText}>{log.text}</Text>
            </View>
          ))
        )}

        <Pressable onPress={onShare} style={styles.share}>
          <Text style={styles.shareText}>Share invite</Text>
        </Pressable>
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
  scroll: { paddingHorizontal: CommitSpacing.screenPadding, paddingBottom: 40, gap: 14 },
  hero: { gap: 12, marginBottom: 4 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modePill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  modeStandard: { backgroundColor: 'rgba(124, 158, 255, 0.2)' },
  modeSavage: { backgroundColor: 'rgba(230, 57, 70, 0.25)' },
  modeText: { color: CommitColors.text, fontWeight: '800', fontSize: 12 },
  count: { color: CommitColors.accent, fontWeight: '800', fontSize: 15 },
  title: { color: CommitColors.text, fontSize: 26, fontWeight: '900', lineHeight: 32 },
  checkIn: {
    backgroundColor: CommitColors.accent,
    borderRadius: CommitSpacing.cardRadius,
    padding: 18,
    gap: 6,
  },
  checkInText: { color: CommitColors.text, fontSize: 18, fontWeight: '900', textAlign: 'center' },
  checkInSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, textAlign: 'center' },
  join: {
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderRadius: CommitSpacing.buttonRadius,
    paddingVertical: 14,
    alignItems: 'center',
    backgroundColor: CommitColors.backgroundElevated,
  },
  joinText: { color: CommitColors.text, fontWeight: '800', fontSize: 16 },
  section: {
    color: CommitColors.text,
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginTop: 8,
  },
  memberRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: CommitColors.border,
  },
  memberLeft: { flex: 1, gap: 4 },
  memberName: { color: CommitColors.text, fontSize: 16, fontWeight: '800' },
  streak: { color: CommitColors.textMuted, fontSize: 13 },
  todayEmoji: { fontSize: 22 },
  feedEmpty: { color: CommitColors.textDim, fontSize: 14, lineHeight: 20 },
  feedItem: {
    backgroundColor: CommitColors.backgroundElevated,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: CommitColors.border,
    gap: 4,
  },
  feedName: { color: CommitColors.accent, fontSize: 12, fontWeight: '800' },
  feedText: { color: CommitColors.text, fontSize: 15, lineHeight: 22 },
  share: {
    marginTop: 8,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: CommitColors.border,
    borderRadius: CommitSpacing.buttonRadius,
  },
  shareText: { color: CommitColors.text, fontWeight: '700', fontSize: 15 },
  muted: { color: CommitColors.textMuted, textAlign: 'center' },
  error: { color: CommitColors.accent, marginBottom: 8, textAlign: 'center' },
});
