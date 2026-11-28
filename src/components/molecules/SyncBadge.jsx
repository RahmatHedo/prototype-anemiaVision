import { View, Text, StyleSheet } from 'react-native';
import { Cloud } from 'lucide-react-native';
import { COLORS } from '../../constants/colors';

export default function SyncBadge({ status = 'pending', label, style }) {
  const synced = status === 'synced';
  const color = synced ? COLORS.healthy : COLORS.warning;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: synced ? '#DCFCE7' : '#FEF3C7' },
        style,
      ]}
    >
      <Cloud size={12} color={color} style={{ marginRight: 4 }} />
      <Text style={[styles.text, { color }]}>
        {label || (synced ? 'Tersinkronisasi' : 'Pending')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
  },
});
