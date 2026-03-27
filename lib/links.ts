import * as Linking from 'expo-linking';

/** Deep link into the app for a commit detail screen. */
export function commitDetailDeepLink(commitId: string): string {
  return Linking.createURL(`commit/${commitId}`);
}

/** Deep link for accepting a private invite (token matches joinLinks doc id). */
export function inviteDeepLink(token: string): string {
  return Linking.createURL(`commit/join/${token}`);
}
