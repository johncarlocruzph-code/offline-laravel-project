import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import ErrorMessage from '@/components/ErrorMessage';
import LoadingView from '@/components/LoadingView';
import StatusBadge from '@/components/StatusBadge';
import { COLORS, STATUS_COLORS } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest, Item } from '@/services/api';

const STATUS_OPTIONS = ['lost', 'found', 'claimed'] as const;

export default function ItemDetailScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { token } = useAuth();
  const router = useRouter();

  const [item, setItem] = useState<Item | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goBackToList = useCallback(() => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(app)');
    }
  }, [router]);

  const loadItem = useCallback(async () => {
    if (!token) return;
    if (!id) {
      setError('Invalid item ID.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiRequest<Item>(`/items/${id}`, 'GET', undefined, token);
      setItem(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load item details.');
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    void loadItem();
  }, [loadItem]);

  async function handleStatusChange(nextStatus: (typeof STATUS_OPTIONS)[number]) {
    if (!item || !token || item.status === nextStatus) return;
    setBusy(true);

    try {
      const updated = await apiRequest<Item>(
        `/items/${item.id}`,
        'PUT',
        { status: nextStatus },
        token,
      );
      setItem(updated);
    } catch (err) {
      Alert.alert('Update Failed', err instanceof Error ? err.message : 'Could not update status.');
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    if (!item || !token) return;
    Alert.alert('Delete Item', `Remove "${item.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setBusy(true);
          try {
            await apiRequest<{ message: string }>(`/items/${item.id}`, 'DELETE', undefined, token);
            goBackToList();
          } catch (err) {
            Alert.alert('Delete Failed', err instanceof Error ? err.message : 'Could not delete item.');
            setBusy(false);
          }
        },
      },
    ]);
  }

  if (loading) {
    return <LoadingView message="Loading item details..." />;
  }

  if (error || !item) {
    return <ErrorMessage message={error ?? 'Item not found.'} onRetry={() => void loadItem()} />;
  }

  const formattedDate = item.created_at
    ? item.created_at.replace('T', ' ').slice(0, 16)
    : 'Unknown date';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>{item.name}</Text>
          <StatusBadge status={item.status} />
        </View>

        <Text style={styles.sectionLabel}>Description</Text>
        <Text style={styles.bodyText}>{item.description}</Text>

        <Text style={styles.sectionLabel}>Location</Text>
        <Text style={styles.bodyText}>{item.location}</Text>

        <Text style={styles.sectionLabel}>Reported On</Text>
        <Text style={styles.metaText}>{formattedDate}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Update Item Status</Text>
        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((option) => {
            const active = item.status === option;
            const statusColor = STATUS_COLORS[option] ?? COLORS.primary;
            return (
              <Pressable
                key={option}
                disabled={busy}
                style={[
                  styles.statusBtn,
                  active && { backgroundColor: statusColor, borderColor: statusColor },
                ]}
                onPress={() => void handleStatusChange(option)}>
                <Text style={[styles.statusBtnText, active && styles.statusBtnTextActive]}>
                  {option.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable style={styles.deleteButton} disabled={busy} onPress={confirmDelete}>
        <Text style={styles.deleteText}>{busy ? 'Please wait...' : 'Delete Item'}</Text>
      </Pressable>

      <Pressable style={styles.backButton} onPress={goBackToList}>
        <Text style={styles.backText}>Back to Items</Text>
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 12 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.muted,
    marginTop: 10,
    textTransform: 'uppercase',
  },
  bodyText: { fontSize: 15, color: COLORS.text, marginTop: 2 },
  metaText: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statusBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  statusBtnTextActive: { color: '#ffffff' },
  deleteButton: {
    backgroundColor: COLORS.danger ?? '#dc2626',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  deleteText: { color: '#ffffff', fontWeight: 'bold', fontSize: 15 },
  backButton: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  backText: { color: COLORS.text, fontWeight: '600', fontSize: 14 },
});