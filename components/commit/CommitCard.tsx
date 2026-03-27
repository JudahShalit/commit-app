import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CommitColors, CommitSpacing } from '@/constants/commit-theme';
import { daysRemaining, getLocalDateKey } from '@/lib/dates';
import { CommitListItem } from '@/lib/firestore/commits';
import { DailyCheckDoc, subscribeDailyChecksForDate } from '@/lib/firestore/daily';
import { getUserDisplayName } from '@/lib/firestore/users';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase();
  return name.slice(0, 2).toUpperCase() || '?';
}

function statusEmoji(userId: string, checks: DailyCheckDoc[]): '✅' | '⏳' | '❌' {
  const row = checks.find((c) => c.userId === userId);
  if (!row || row.status === 'pending') return '⏳';
  if (row.status === 'complete') return '✅';
  return '❌';
}

type Props = {
  commit: CommitListItem;
  currentUserId: string;
  onCheckIn: (commitId: string) => void;
};

export function CommitCard({ commit, currentUserId, onCheckIn }: Props) {
  const router = useRouter();
  const today = useMemo(() => getLocalDateKey(), []);
  const [checks, setChecks] = useState<DailyCheckDoc[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const unsub = subscribeDailyChecksForDate(
      commit.id,
      today,
      (rows) => setChecks(rows),
      () => setChecks([])
    );
    return unsub;
  }, [commit.id, today]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const map: Record<string, string> = {};
      for (const uid of commit.memberIds) {
        map[uid] = await getUserDisplayName(uid);
      }
      if (!cancelled) setNames(map);
    })();
    return () => {
      cancelled = true;
    };
  }, [commit.memberIds]);

  const remaining = daysRemaining(commit.endDate);
  const isMember = commit.memberIds.includes(currentUserId);
  const myCheck = checks.find((c) => c.userId === currentUserId);
  const needsCheckIn = isMember && myCheck?.status !== 'complete';

  return (
    <View style={styles.card}>
      <Pressable onPress={() => router.push(`/commit/${commit.id}`)} style={styles.cardMain}>
        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={2}>
            {commit.title}
          </Text>
          <View style={styles.badges}>
            <View
              style={[
                styles.modePill,
                commit.mode === 'savage' ? styles.modeSavage : styles.modeStandard,
              ]}>
              <Text style={styles.modeText}>{commit.mode === 'savage' ? 'Savage' : 'Standard'}</Text>
            </View>
            <Text style={styles.days}>{remaining}d left</Text>
          </View>
        </View>

        <View style={styles.avatars}>
          {commit.memberIds.slice(0, 6).map((uid) => (
            <View key={uid} style={styles.avatarWrap}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials(names[uid] ?? '?')}</Text>
              </View>
              <Text style={styles.statusEmoji}>{statusEmoji(uid, checks)}</Text>
            </View>
          ))}
        </View>
      </Pressable>

      {needsCheckIn ? (
        <Pressable onPress={() => onCheckIn(commit.id)} style={styles.checkIn}>
          <Text style={styles.checkInText}>Check In</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: CommitColors.backgroundElevated,
    borderRadius: CommitSpacing.cardRadius,
    borderWidth: 1,
    borderColor: CommitColors.border,
    overflow: 'hidden',
  },
  cardMain: { padding: 16, gap: 14 },
  titleBlock: { gap: 8 },
  title: { color: CommitColors.text, fontSize: 18, fontWeight: '700' },
  badges: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  modePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  modeStandard: { backgroundColor: 'rgba(124, 158, 255, 0.2)' },
  modeSavage: { backgroundColor: 'rgba(230, 57, 70, 0.25)' },
  modeText: { color: CommitColors.text, fontSize: 12, fontWeight: '700' },
  days: { color: CommitColors.textMuted, fontSize: 13, fontWeight: '600' },
  avatars: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  avatarWrap: { alignItems: 'center', gap: 2 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: CommitColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: CommitColors.border,
  },
  avatarText: { color: CommitColors.text, fontSize: 12, fontWeight: '800' },
  statusEmoji: { fontSize: 12 },
  checkIn: {
    backgroundColor: CommitColors.accent,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomLeftRadius: CommitSpacing.cardRadius,
    borderBottomRightRadius: CommitSpacing.cardRadius,
  },
  checkInText: { color: CommitColors.text, fontSize: 16, fontWeight: '800' },
});
