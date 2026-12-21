import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { initSounds } from '../feedback';
import { colors } from '../ui/theme';

export default function RootLayout() {
  useEffect(() => {
    initSounds();
  }, []);

  return (
    <SafeAreaProvider>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.night }, animation: 'fade' }} />
      <StatusBar style="light" />
    </SafeAreaProvider>
  );
}
