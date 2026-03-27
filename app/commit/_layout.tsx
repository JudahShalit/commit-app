import { Stack } from 'expo-router';

import { CommitColors } from '@/constants/commit-theme';

export default function CommitLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: CommitColors.backgroundElevated },
        headerTintColor: CommitColors.text,
        headerTitleStyle: { color: CommitColors.text, fontWeight: '700' },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: CommitColors.background },
      }}>
      <Stack.Screen name="create" options={{ title: 'New Commit' }} />
      <Stack.Screen name="[id]" options={{ title: 'Commit' }} />
      <Stack.Screen name="join/[token]" options={{ title: 'Invite' }} />
    </Stack>
  );
}
