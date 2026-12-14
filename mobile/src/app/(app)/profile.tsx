import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';

const GROUP_MEMBERS = [
  'John Carlo Cruz',
  'Francis Lawas',
  'Michelle Amor Calzada',
  'Joseph Tano',
  'Dave Nino Edison Lato',
];

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          setLoggingOut(true);
          try {
            await logout();
          } finally {
            setLoggingOut(false);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Signed-in Account</Text>
        <Text style={styles.name}>{user?.name ?? 'User'}</Text>
        <Text style={styles.email}>{user?.email ?? ''}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Lost and Found — Group 2</Text>
        <Text style={styles.subtitle}>
          ITM 112 Laravel REST API + Free Elec. 104 React Native (Expo) Companion App
        </Text>
        {GROUP_MEMBERS.map((member) => (
          <Text key={member} style={styles.member}>
            • {member}
          </Text>
        ))}
      </View>

      <Pressable
        style={[styles.logoutButton, loggingOut && styles.logoutButtonDisabled]}
        disabled={loggingOut}
        onPress={handleLogout}>
        <Text style={styles.logoutText}>{loggingOut ? 'Signing out...' : 'Logout'}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 16 },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  name: { fontSize: 20, fontWeight: 'bold', color: COLORS.text },
  email: { fontSize: 14, color: COLORS.muted, marginTop: 4 },
  subtitle: { fontSize: 13, color: COLORS.muted, marginBottom: 10 },
  member: { fontSize: 14, color: COLORS.text, marginVertical: 3 },
  logoutButton: {
    backgroundColor: COLORS.danger,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  logoutButtonDisabled: { opacity: 0.7 },
  logoutText: { color: '#ffffff', fontWeight: 'bold', fontSize: 16 },
});