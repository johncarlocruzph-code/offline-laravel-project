import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { COLORS } from '../constants/colors';
import { useAuth } from '../contexts/auth-context';
import { ApiError } from '../services/api';

export default function RegisterScreen() {
  const { register } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]> | null>(null);

  async function handleRegister() {
    setLoading(true);
    setError(null);
    setFieldErrors(null);

    try {
      await register(name, email, password);
      router.replace('/');
    } catch (cause) {
      if (cause instanceof ApiError) {
        setError(cause.message);
        setFieldErrors(cause.errors);
      } else if (cause instanceof Error) {
        setError(cause.message);
      } else {
        setError('Cannot reach the server. Check your WiFi and the API URL.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>

      <TextInput style={styles.input} placeholder="Name" value={name} onChangeText={setName} />
      {fieldErrors?.name ? <Text style={styles.error}>{fieldErrors.name[0]}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      {fieldErrors?.email ? <Text style={styles.error}>{fieldErrors.email[0]}</Text> : null}

      <TextInput
        style={styles.input}
        placeholder="Password (at least 6 characters)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {fieldErrors?.password ? <Text style={styles.error}>{fieldErrors.password[0]}</Text> : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Register</Text>}
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  title: { fontSize: 26, fontWeight: 'bold', color: COLORS.primary, textAlign: 'center', marginBottom: 24 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  error: { color: COLORS.danger, marginBottom: 8 },
  button: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#ffffff', fontWeight: '600' },
  link: { color: COLORS.primary, textAlign: 'center', marginTop: 16 },
});