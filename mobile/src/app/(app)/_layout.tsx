import { Tabs } from 'expo-router';

import { COLORS } from '@/constants/colors';

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: '#ffffff',
      }}>
      <Tabs.Screen name="index" options={{ title: 'Items' }} />
      <Tabs.Screen name="add" options={{ title: 'Add Item' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}