import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

import { firebaseApp, firestoreDb } from '@/lib/firebase';

export type CommitMode = 'standard' | 'savage';

export type CreateCommitInput = {
  title: string;
  durationDays: number;
  endDate: string;
  isPublic: boolean;
  mode: CommitMode;
  ownerId: string;
};

export type CreateCommitResult = {
  commitId: string;
  /** Present when commit is private — use for invite deep links. */
  inviteToken?: string;
};

export type CommitListItem = {
  id: string;
  title: string;
  mode: CommitMode;
  isPublic: boolean;
  memberCount: number;
  endDate: string;
  memberIds: string[];
};

export type CommitDetail = CommitListItem & {
  ownerId: string;
  startDate: string;
  status: string;
  inviteToken: string | null;
};

function randomInviteToken(): string {
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function createCommit(input: CreateCommitInput): Promise<CreateCommitResult> {
  const inviteToken = input.isPublic ? undefined : randomInviteToken();

  const commitRef = await addDoc(collection(firestoreDb, 'commits'), {
    title: input.title.trim(),
    goalType: 'general',
    duration: input.durationDays,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: input.endDate,
    isPublic: input.isPublic,
    mode: input.mode,
    memberIds: [input.ownerId],
    ownerId: input.ownerId,
    roadmap: [],
    status: 'active',
    memberCount: 1,
    inviteToken: inviteToken ?? null,
    createdAt: serverTimestamp(),
  });

  await setDoc(doc(firestoreDb, 'commits', commitRef.id, 'members', input.ownerId), {
    userId: input.ownerId,
    role: 'owner',
    joinedAt: serverTimestamp(),
  });

  if (!input.isPublic && inviteToken) {
    await setDoc(doc(firestoreDb, 'joinLinks', inviteToken), {
      commitId: commitRef.id,
      title: input.title.trim(),
      mode: input.mode,
      endDate: input.endDate,
      memberCount: 1,
      maxMembers: 6,
      createdAt: serverTimestamp(),
    });
  }

  return { commitId: commitRef.id, inviteToken };
}

export function subscribeToUserCommits(
  userId: string,
  onData: (commits: CommitListItem[]) => void,
  onError: (error: Error) => void
) {
  const q = query(collection(firestoreDb, 'commits'), where('memberIds', 'array-contains', userId));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: CommitListItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          mode: (data.mode ?? 'standard') as CommitMode,
          isPublic: Boolean(data.isPublic),
          memberCount: Number(data.memberCount ?? 0),
          endDate: String(data.endDate ?? ''),
          memberIds: (data.memberIds as string[] | undefined) ?? [],
        };
      });
      onData(rows);
    },
    (error) => onError(error)
  );
}

export function subscribeToPublicCommits(
  onData: (commits: CommitListItem[]) => void,
  onError: (error: Error) => void
) {
  const q = query(collection(firestoreDb, 'commits'), where('isPublic', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      const rows: CommitListItem[] = snapshot.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          title: String(data.title ?? ''),
          mode: (data.mode ?? 'standard') as CommitMode,
          isPublic: true,
          memberCount: Number(data.memberCount ?? 0),
          endDate: String(data.endDate ?? ''),
          memberIds: (data.memberIds as string[] | undefined) ?? [],
        };
      });
      onData(rows);
    },
    (error) => onError(error)
  );
}

export async function getCommit(commitId: string): Promise<CommitDetail | null> {
  const snap = await getDoc(doc(firestoreDb, 'commits', commitId));
  if (!snap.exists()) return null;
  const data = snap.data();
  const memberIds = (data.memberIds as string[] | undefined) ?? [];
  return {
    id: snap.id,
    title: String(data.title ?? ''),
    mode: (data.mode ?? 'standard') as CommitMode,
    isPublic: Boolean(data.isPublic),
    memberCount: Number(data.memberCount ?? 0),
    endDate: String(data.endDate ?? ''),
    ownerId: String(data.ownerId ?? ''),
    startDate: String(data.startDate ?? ''),
    status: String(data.status ?? 'active'),
    memberIds,
    inviteToken: (data.inviteToken as string | undefined) ?? null,
  };
}

export function subscribeToCommit(
  commitId: string,
  onData: (commit: CommitDetail | null) => void,
  onError: (error: Error) => void
) {
  const ref = doc(firestoreDb, 'commits', commitId);
  return onSnapshot(
    ref,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const data = snapshot.data();
      const memberIds = (data.memberIds as string[] | undefined) ?? [];
      onData({
        id: snapshot.id,
        title: String(data.title ?? ''),
        mode: (data.mode ?? 'standard') as CommitMode,
        isPublic: Boolean(data.isPublic),
        memberCount: Number(data.memberCount ?? 0),
        endDate: String(data.endDate ?? ''),
        ownerId: String(data.ownerId ?? ''),
        startDate: String(data.startDate ?? ''),
        status: String(data.status ?? 'active'),
        memberIds,
        inviteToken: (data.inviteToken as string | undefined) ?? null,
      });
    },
    (error) => onError(error)
  );
}

/** Join a public commit from the client (Firestore rules validate). */
export async function joinPublicCommit(commitId: string, userId: string): Promise<void> {
  const commitRef = doc(firestoreDb, 'commits', commitId);
  const memberRef = doc(firestoreDb, 'commits', commitId, 'members', userId);

  await runTransaction(firestoreDb, async (transaction) => {
    const commitSnap = await transaction.get(commitRef);
    if (!commitSnap.exists()) throw new Error('Commit not found');
    const data = commitSnap.data();
    if (data.isPublic !== true) throw new Error('This commit is not public');
    const memberIds: string[] = data.memberIds ?? [];
    if (memberIds.includes(userId)) return;
    const count = Number(data.memberCount ?? 0);
    if (count >= 6) throw new Error('This group is full (6 members max)');

    transaction.set(memberRef, {
      userId,
      role: 'member',
      joinedAt: serverTimestamp(),
    });

    transaction.update(commitRef, {
      memberIds: arrayUnion(userId),
      memberCount: increment(1),
    });
  });
}

export type JoinLinkPreview = {
  token: string;
  commitId: string;
  title: string;
  mode: CommitMode;
  endDate: string;
  memberCount: number;
  maxMembers: number;
};

export async function getJoinLinkPreview(token: string): Promise<JoinLinkPreview | null> {
  const snap = await getDoc(doc(firestoreDb, 'joinLinks', token));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    token,
    commitId: String(data.commitId ?? ''),
    title: String(data.title ?? ''),
    mode: (data.mode ?? 'standard') as CommitMode,
    endDate: String(data.endDate ?? ''),
    memberCount: Number(data.memberCount ?? 0),
    maxMembers: Number(data.maxMembers ?? 6),
  };
}

/**
 * Private invite join — requires deployed Cloud Function `joinWithInvite`
 * (Admin SDK updates commit + member; client rules block private self-join).
 */
export async function joinPrivateCommitWithToken(token: string): Promise<void> {
  const joinWithInvite = httpsCallable(getFunctions(firebaseApp, 'us-central1'), 'joinWithInvite');
  await joinWithInvite({ token });
}
