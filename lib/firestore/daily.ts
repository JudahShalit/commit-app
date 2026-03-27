import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
} from 'firebase/firestore';

import { addDaysToDateKey, getLocalDateKey } from '@/lib/dates';
import { firestoreDb } from '@/lib/firebase';

export type DailyCheckStatus = 'complete' | 'pending' | 'missed';

export type DailyCheckDoc = {
  id: string;
  userId: string;
  dateKey: string;
  status: DailyCheckStatus;
  runningStreak: number;
};

export type DailyLogEntry = {
  id: string;
  userId: string;
  dateKey: string;
  text: string;
  createdAt: Date | null;
};

export function dailyCheckDocId(dateKey: string, userId: string): string {
  return `${dateKey}_${userId}`;
}

function checksCollection(commitId: string) {
  return collection(firestoreDb, 'commits', commitId, 'dailyChecks');
}

function logsCollection(commitId: string) {
  return collection(firestoreDb, 'commits', commitId, 'dailyLogs');
}

/** Realtime: all daily check docs for a given calendar day in this commit. */
export function subscribeDailyChecksForDate(
  commitId: string,
  dateKey: string,
  onData: (checks: DailyCheckDoc[]) => void,
  onError: (e: Error) => void
) {
  const q = query(checksCollection(commitId), where('dateKey', '==', dateKey));
  return onSnapshot(
    q,
    (snap) => {
      const rows: DailyCheckDoc[] = snap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          userId: String(x.userId ?? ''),
          dateKey: String(x.dateKey ?? ''),
          status: (x.status ?? 'pending') as DailyCheckStatus,
          runningStreak: typeof x.runningStreak === 'number' ? x.runningStreak : 0,
        };
      });
      onData(rows);
    },
    onError
  );
}

export function subscribeTodayLogs(
  commitId: string,
  dateKey: string,
  onData: (logs: DailyLogEntry[]) => void,
  onError: (e: Error) => void
) {
  const q = query(logsCollection(commitId), where('dateKey', '==', dateKey));
  return onSnapshot(
    q,
    (snap) => {
      const rows: DailyLogEntry[] = snap.docs.map((d) => {
        const x = d.data();
        const ts = x.createdAt;
        const createdAt =
          ts && typeof ts.toDate === 'function'
            ? ts.toDate()
            : ts instanceof Date
              ? ts
              : null;
        return {
          id: d.id,
          userId: String(x.userId ?? ''),
          dateKey: String(x.dateKey ?? ''),
          text: String(x.text ?? ''),
          createdAt,
        };
      });
      rows.sort((a, b) => {
        const ta = a.createdAt?.getTime() ?? 0;
        const tb = b.createdAt?.getTime() ?? 0;
        return tb - ta;
      });
      onData(rows);
    },
    onError
  );
}

/**
 * Check in for “today” (local). Writes dailyChecks doc + optional log line in dailyLogs.
 */
export async function checkInToday(
  commitId: string,
  userId: string,
  options?: { note?: string }
): Promise<void> {
  const dateKey = getLocalDateKey();
  const yesterdayKey = addDaysToDateKey(dateKey, -1);
  const checkId = dailyCheckDocId(dateKey, userId);
  const checkRef = doc(firestoreDb, 'commits', commitId, 'dailyChecks', checkId);
  const yesterdayRef = doc(firestoreDb, 'commits', commitId, 'dailyChecks', dailyCheckDocId(yesterdayKey, userId));

  await runTransaction(firestoreDb, async (tx) => {
    const todaySnap = await tx.get(checkRef);
    const ySnap = await tx.get(yesterdayRef);

    if (todaySnap.exists()) {
      const cur = todaySnap.data();
      if (cur.status === 'complete') {
        return;
      }
    }

    let runningStreak = 1;
    if (ySnap.exists()) {
      const y = ySnap.data();
      if (y.status === 'complete' && typeof y.runningStreak === 'number') {
        runningStreak = y.runningStreak + 1;
      }
    }

    tx.set(
      checkRef,
      {
        userId,
        dateKey,
        status: 'complete',
        runningStreak,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    const note = options?.note?.trim();
    if (note) {
      const logRef = doc(logsCollection(commitId));
      tx.set(logRef, {
        userId,
        dateKey,
        text: note,
        createdAt: serverTimestamp(),
      });
    }
  });
}

/** Best-effort “miss streak” for UI: consecutive prior days with explicit missed doc (optional). */
export async function getLatestRunningStreak(commitId: string, userId: string): Promise<number> {
  const today = getLocalDateKey();
  const id = dailyCheckDocId(today, userId);
  const ref = doc(firestoreDb, 'commits', commitId, 'dailyChecks', id);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const x = snap.data();
    if (x.status === 'complete' && typeof x.runningStreak === 'number') return x.runningStreak;
  }
  const yRef = doc(firestoreDb, 'commits', commitId, 'dailyChecks', dailyCheckDocId(addDaysToDateKey(today, -1), userId));
  const y = await getDoc(yRef);
  if (y.exists()) {
    const d = y.data();
    if (d.status === 'complete' && typeof d.runningStreak === 'number') return d.runningStreak;
  }
  return 0;
}
