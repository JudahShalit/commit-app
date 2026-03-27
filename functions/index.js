const { onCall, HttpsError } = require('firebase-functions/v2/https');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

/**
 * Private invite join — validates joinLinks/{token} and adds member + updates commit + joinLinks.
 * Public joins use the client transaction + Firestore rules instead.
 */
exports.joinWithInvite = onCall({ region: 'us-central1' }, async (request) => {
  if (!request.auth) {
    throw new HttpsError('unauthenticated', 'Sign in required');
  }
  const data = request.data || {};
  const token = typeof data.token === 'string' ? data.token.trim() : '';
  if (!token || typeof token !== 'string') {
    throw new HttpsError('invalid-argument', 'token is required');
  }
  const uid = request.auth.uid;

  const linkRef = db.collection('joinLinks').doc(token);

  await db.runTransaction(async (t) => {
    const linkSnap = await t.get(linkRef);
    if (!linkSnap.exists) {
      throw new HttpsError('not-found', 'Invalid or expired invite');
    }
    const link = linkSnap.data() || {};
    const commitId = link.commitId;
    if (!commitId || typeof commitId !== 'string') {
      throw new HttpsError('failed-precondition', 'Bad invite data');
    }

    const commitRef = db.collection('commits').doc(commitId);
    const memberRef = commitRef.collection('members').doc(uid);

    // Avoid parallel transaction reads to keep emulator/prod behavior consistent.
    const commitSnap = await t.get(commitRef);
    const memberSnap = await t.get(memberRef);

    if (!commitSnap.exists) {
      throw new HttpsError('not-found', 'Commit missing');
    }
    if (memberSnap.exists) {
      return;
    }

    const d = commitSnap.data() || {};
    if (d.isPublic === true) {
      throw new HttpsError('failed-precondition', 'This group is public — join from Discover');
    }

    const memberIds = d.memberIds || [];
    if (memberIds.includes(uid)) {
      return;
    }
    const count = typeof d.memberCount === 'number' ? d.memberCount : 0;
    if (count >= 6) {
      throw new HttpsError('failed-precondition', 'This group is full (6 members max)');
    }

    const maxMembers = typeof link.maxMembers === 'number' ? link.maxMembers : 6;
    const linkCount = typeof link.memberCount === 'number' ? link.memberCount : 0;
    if (linkCount >= maxMembers) {
      throw new HttpsError('failed-precondition', 'This group is full (6 members max)');
    }

    t.set(memberRef, {
      userId: uid,
      role: 'member',
      joinedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    t.update(commitRef, {
      memberIds: admin.firestore.FieldValue.arrayUnion(uid),
      memberCount: admin.firestore.FieldValue.increment(1),
    });
    t.update(linkRef, {
      memberCount: admin.firestore.FieldValue.increment(1),
    });
  });

  return { ok: true };
});
