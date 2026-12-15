import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import LoadingView from '@/components/LoadingView';
import { COLORS } from '@/constants/colors';
import { AuthProvider, useAuth } from '@/contexts/auth-context';

SplashScreen.preventAutoHideAsync();

function RootNavigator() {
  const { token, loading } = useAuth();
  const loggedIn = token !== null;

  if (loading) {
    return <LoadingView message="Opening the app…" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={loggedIn}>
        <Stack.Screen name="(app)" />
        <Stack.Screen
          name="item/[id]"
          options={{
            headerShown: true,
            title: 'Item Details',
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: '#ffffff',
          }}
        />
      </Stack.Protected>
      <Stack.Protected guard={!loggedIn}>
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <AnimatedSplashOverlay />
      <RootNavigator />
    </AuthProvider>
  );
}