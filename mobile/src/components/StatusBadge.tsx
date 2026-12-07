import { StyleSheet, Text, View } from 'react-native';

import { STATUS_COLORS } from '@/constants/colors';

type Props = {
  status: string;
};

export default function StatusBadge({ status }: Props) {
  const backgroundColor = STATUS_COLORS[status] ?? '#9ca3af';

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <Text style={styles.text}>{status.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  text: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});