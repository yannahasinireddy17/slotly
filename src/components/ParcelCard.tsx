import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Parcel } from '../constants/mockData';
import { colors } from '../theme/colors';

type Props = {
  parcel: Parcel;
};

export function ParcelCard({ parcel }: Props) {
  const isDelivered = parcel.status === 'Delivered';

  return (
    <View style={styles.card}>
      <View style={[styles.iconBox, { backgroundColor: `${parcel.color}18` }]}>
        <MaterialCommunityIcons color={parcel.color} name={parcel.icon} size={24} />
      </View>
      <View style={styles.details}>
        <Text style={styles.courier}>{parcel.courier}</Text>
        <Text style={styles.tracking}>{parcel.id}</Text>
        <View style={styles.metaRow}>
          <MaterialCommunityIcons
            color={isDelivered ? colors.success : colors.muted}
            name={isDelivered ? 'check-circle-outline' : 'clock-outline'}
            size={14}
          />
          <Text style={[styles.eta, isDelivered && styles.delivered]}>{parcel.eta}</Text>
        </View>
      </View>
      <View style={[styles.status, { backgroundColor: `${parcel.color}18` }]}>
        <Text style={[styles.statusText, { color: parcel.color }]}>{parcel.status}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    padding: 14,
  },
  iconBox: { alignItems: 'center', borderRadius: 14, height: 48, justifyContent: 'center', width: 48 },
  details: { flex: 1, gap: 3 },
  courier: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  tracking: { color: colors.muted, fontSize: 11 },
  metaRow: { alignItems: 'center', flexDirection: 'row', gap: 5, marginTop: 3 },
  eta: { color: colors.muted, fontSize: 11 },
  delivered: { color: colors.success },
  status: { alignSelf: 'flex-start', borderRadius: 8, paddingHorizontal: 7, paddingVertical: 5 },
  statusText: { fontSize: 9, fontWeight: '800' },
});
