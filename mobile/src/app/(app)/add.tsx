import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { COLORS, STATUS_COLORS } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { ApiError, apiRequest, Item } from '@/services/api';

const STATUS_OPTIONS = ['lost', 'found', 'claimed'] as const;

export default function AddItemScreen() {
  const { token } = useAuth();
  const router = useRouter();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]>('lost');
  const [submitting, setSubmitting] = useState(false);
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  async function handleSubmit() {
    setSubmitting(true);
    setGeneralError(null);
    setFieldErrors({});

    try {
      await apiRequest<Item>(
        '/items',
        'POST',
        { name: name.trim(), description: description.trim(), location: location.trim(), status },
        token,
      );

      setName('');
      setDescription('');
      setLocation('');
      setStatus('lost');

      Alert.alert('Saved', 'Item has been reported successfully.', [
        { text: 'OK', onPress: () => router.replace('/') },
      ]);
    } catch (err) {
      if (err instanceof ApiError) {
        setGeneralError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setGeneralError(err instanceof Error ? err.message : 'Unable to save item.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Report Lost or Found Item</Text>

      {generalError ? <Text style={styles.errorBanner}>{generalError}</Text> : null}

      <Text style={styles.label}>Item Name</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Black Umbrella"
        value={name}
        onChangeText={setName}
      />
      {fieldErrors.name?.[0] ? <Text style={styles.fieldError}>{fieldErrors.name[0]}</Text> : null}

      <Text style={styles.label}>Description</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Color, brand, or identifying details"
        multiline
        numberOfLines={3}
        value={description}
        onChangeText={setDescription}
      />
      {fieldErrors.description?.[0] ? (
        <Text style={styles.fieldError}>{fieldErrors.description[0]}</Text>
      ) : null}

      <Text style={styles.label}>Location</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g. Library entrance, Room 204"
        value={location}
        onChangeText={setLocation}
      />
      {fieldErrors.location?.[0] ? (
        <Text style={styles.fieldError}>{fieldErrors.location[0]}</Text>
      ) : null}

      <Text style={styles.label}>Status</Text>
      <View style={styles.statusRow}>
        {STATUS_OPTIONS.map((option) => {
          const selected = status === option;
          return (
            <Pressable
              key={option}
              style={[
                styles.statusOption,
                selected && { backgroundColor: STATUS_COLORS[option], borderColor: STATUS_COLORS[option] },
              ]}
              onPress={() => setStatus(option)}>
              <Text style={[styles.statusText, selected && styles.statusTextSelected]}>
                {option.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {fieldErrors.status?.[0] ? (
        <Text style={styles.fieldError}>{fieldErrors.status[0]}</Text>
      ) : null}

      <Pressable
        style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
        disabled={submitting}
        onPress={() => void handleSubmit()}>
        {submitting ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.submitText}>Submit Report</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20 },
  heading: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, marginBottom: 16 },
  errorBanner: {
    backgroundColor: '#fee2e2',
    color: COLORS.danger,
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 14,
  },
  label: { fontSize: 14, fontWeight: '600', color: COLORS.text, marginBottom: 6, marginTop: 10 },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: COLORS.text,
  },
  textArea: { minHeight: 84, textAlignVertical: 'top' },
  fieldError: { color: COLORS.danger, fontSize: 12, marginTop: 4 },
  statusRow: { flexDirection: 'row', gap: 10, marginTop: 4 },
  statusOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  statusText: { fontWeight: '700', fontSize: 12, color: COLORS.text },
  statusTextSelected: { color: '#ffffff' },
  submitButton: {
    marginTop: 24,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: { opacity: 0.7 },
  submitText: { color: '#ffffff', fontWeight: 'bold', fontSize: 16 },
});