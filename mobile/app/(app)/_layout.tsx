import { Stack } from 'expo-router';
import { COLORS } from '../../src/constants';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: COLORS.bg } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="select-type" />
      <Stack.Screen name="nova/chat" />
      <Stack.Screen name="book/view" />
      <Stack.Screen name="paywall" />
    </Stack>
  );
}
