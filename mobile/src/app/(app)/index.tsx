import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import ErrorMessage from '@/components/ErrorMessage';
import LoadingView from '@/components/LoadingView';
import StatusBadge from '@/components/StatusBadge';
import { COLORS, STATUS_COLORS } from '@/constants/colors';
import { useAuth } from '@/contexts/auth-context';
import { apiRequest, Item } from '@/services/api';

const FILTERS = ['all', 'lost', 'found', 'claimed'] as const;

export default function ItemsScreen() {
  const { token } = useAuth();
  const router = useRouter();

  const [items, setItems] = useState<Item[]>([]);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(
    async (isRefresh = false) => {
      if (!token) return;
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      try {
        const data = await apiRequest<Item[]>('/items', 'GET', undefined, token);
        setItems(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load items.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useFocusEffect(
    useCallback(() => {
      void loadItems();
    }, [loadItems]),
  );

  function confirmDelete(item: Item) {
    if (!token || deletingId !== null) return;
    Alert.alert('Delete Item', `Remove "${item.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeletingId(item.id);
          try {
            await apiRequest<{ message: string }>(`/items/${item.id}`, 'DELETE', undefined, token);
            setItems((prev) => prev.filter((entry) => entry.id !== item.id));
          } catch (err) {
            Alert.alert(
              'Delete Failed',
              err instanceof Error ? err.message : 'Could not delete item.',
            );
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  }

  const filteredItems =
    filter === 'all' ? items : items.filter((item) => item.status === filter);

  if (loading && !refreshing) {
    return <LoadingView message="Loading items..." />;
  }

  if (error && items.length === 0) {
    return <ErrorMessage message={error} onRetry={() => void loadItems()} />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {FILTERS.map((option) => {
          const active = filter === option;
          const activeColor = option === 'all' ? COLORS.primary : STATUS_COLORS[option];
          return (
            <Pressable
              key={option}
              style={[
                styles.filterChip,
                active && { backgroundColor: activeColor, borderColor: activeColor },
              ]}
              onPress={() => setFilter(option)}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {option.toUpperCase()}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={
          filteredItems.length === 0 ? styles.emptyContainer : styles.listContent
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void loadItems(true)}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No items found</Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'all'
                ? 'Tap "Add Item" below to report a lost or found item.'
                : `No items marked as ${filter.toUpperCase()} yet.`}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/item/[id]',
                params: { id: String(item.id) },
              })
            }>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.name}
              </Text>
              <StatusBadge status={item.status} />
              <Pressable
                hitSlop={8}
                disabled={deletingId === item.id}
                style={styles.deleteIconBtn}
                onPress={(e) => {
                  e.stopPropagation();
                  confirmDelete(item);
                }}>
                <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
              </Pressable>
            </View>
            <Text style={styles.cardDescription} numberOfLines={2}>
              {item.description}
            </Text>
            <Text style={styles.cardMeta}>Location: {item.location}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 8,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    alignItems: 'center',
  },
  filterText: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  filterTextActive: { color: '#ffffff' },
  listContent: { padding: 16, paddingTop: 8 },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: 24 },
  emptyBox: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, marginBottom: 6 },
  emptySubtitle: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.text, flex: 1 },
  deleteIconBtn: {
    padding: 4,
    borderRadius: 6,
  },
  cardDescription: { fontSize: 14, color: COLORS.text, marginBottom: 8 },
  cardMeta: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
});