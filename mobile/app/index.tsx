import { useEffect } from 'react';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useStore } from '../src/lib/store';
import { api } from '../src/lib/api';
import { View, ActivityIndicator } from 'react-native';
import { COLORS } from '../src/constants';

export default function Index() {
  const { setUser, setToken } = useStore();

  useEffect(() => {
    (async () => {
      try {
        const token = await SecureStore.getItemAsync('token');
        if (!token) {
          router.replace('/onboarding');
          return;
        }
        setToken(token);
        const user = await api.auth.me();
        setUser(user);
        router.replace('/(app)/(tabs)/home');
      } catch {
        await SecureStore.deleteItemAsync('token');
        router.replace('/onboarding');
      }
    })();
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={COLORS.nova} size="large" />
    </View>
  );
}
