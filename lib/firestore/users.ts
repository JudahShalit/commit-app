import { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { firestoreDb } from '@/lib/firebase';

export async function getUserDisplayName(uid: string): Promise<string> {
  const snap = await getDoc(doc(firestoreDb, 'users', uid));
  if (!snap.exists()) return 'Member';
  const n = snap.data().name;
  return typeof n === 'string' && n.trim() ? n.trim() : 'Member';
}

function inferNameFromUser(user: User): string {
  if (user.displayName?.trim()) return user.displayName.trim();
  if (user.email?.includes('@')) return user.email.split('@')[0] ?? 'Commit User';
  return 'Commit User';
}

export async function ensureUserProfile(user: User) {
  const userRef = doc(firestoreDb, 'users', user.uid);
  const existing = await getDoc(userRef);
  if (existing.exists()) {
    await setDoc(
      userRef,
      {
        email: user.email ?? '',
        lastLoginAt: serverTimestamp(),
      },
      { merge: true }
    );
    return;
  }

  await setDoc(userRef, {
    name: inferNameFromUser(user),
    email: user.email ?? '',
    commitIds: [],
    createdAt: serverTimestamp(),
    lastLoginAt: serverTimestamp(),
  });
}

