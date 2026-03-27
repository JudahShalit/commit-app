import Constants from 'expo-constants';
import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { Firestore, getFirestore } from 'firebase/firestore';

type Extra = {
  firebaseApiKey?: string;
  firebaseAuthDomain?: string;
  firebaseProjectId?: string;
  firebaseStorageBucket?: string;
  firebaseMessagingSenderId?: string;
  firebaseAppId?: string;
  firebaseMeasurementId?: string;
};

function getExtra(): Extra {
  const expoConfig = Constants.expoConfig ?? Constants.manifest;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((expoConfig as any)?.extra ?? {}) as Extra;
}

const extra = getExtra();

function requireValue(key: keyof Extra): string {
  const value = extra[key];
  if (!value) {
    throw new Error(
      `Missing Expo config value: expo.extra.${String(key)}. ` +
        `Fill it in app.json (or use app.config.ts) before running.`
    );
  }
  return value;
}

const firebaseConfig = {
  apiKey: requireValue('firebaseApiKey'),
  authDomain: requireValue('firebaseAuthDomain'),
  projectId: requireValue('firebaseProjectId'),
  storageBucket: requireValue('firebaseStorageBucket'),
  messagingSenderId: requireValue('firebaseMessagingSenderId'),
  appId: requireValue('firebaseAppId'),
  measurementId: extra.firebaseMeasurementId,
};

export const firebaseApp: FirebaseApp = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
export const firebaseAuth: Auth = getAuth(firebaseApp);
export const firestoreDb: Firestore = getFirestore(firebaseApp);

