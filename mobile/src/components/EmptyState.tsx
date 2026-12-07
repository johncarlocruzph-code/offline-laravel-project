import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '../constants/colors';

type Props = {
  message: string;
};

export default function EmptyState({ message }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', padding: 24 },
  text: { color: COLORS.muted, fontSize: 16 },
});