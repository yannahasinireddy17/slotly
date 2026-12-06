import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { MaterialCommunityIcons as MaterialCommunityIconsType } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getActiveBooking,
  getDeliverySlotLabel,
} from '../services/deliverySlotService';
import { getParcelById } from '../services/mockParcelService';
import { colors } from '../theme/colors';

function formatBookingDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date(year, month - 1, day, 12));
}

export function ParcelTrackingScreen() {
  const { trackingId: rawTrackingId } = useLocalSearchParams<{ trackingId?: string }>();
  const trackingId = typeof rawTrackingId === 'string' ? rawTrackingId : '';
  const parcel = trackingId ? getParcelById(trackingId) : undefined;
  const booking = parcel ? getActiveBooking(parcel.id) : undefined;
  const slotLabel = booking ? getDeliverySlotLabel(booking.slotId) : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel="Go back"
          accessibilityRole="button"
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <MaterialCommunityIcons color={colors.ink} name="arrow-left" size={22} />
        </Pressable>
        <Text style={styles.headerTitle}>Parcel tracking</Text>
        <View style={styles.headerSpacer} />
      </View>

      {!parcel ? (
        <View style={styles.notFound}>
          <MaterialCommunityIcons color={colors.muted} name="package-variant" size={42} />
          <Text style={styles.notFoundTitle}>Parcel not found</Text>
          <Text style={styles.notFoundText}>
            This tracking ID is not in the local demo data.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.replace('/my-deliveries')}
            style={styles.primaryButton}
          >
            <Text style={styles.primaryButtonText}>View my deliveries</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.parcelCard}>
            <View style={styles.parcelHeader}>
              <View style={[styles.parcelIcon, { backgroundColor: `${parcel.color}18` }]}>
                <MaterialCommunityIcons color={parcel.color} name={parcel.icon} size={26} />
              </View>
              <View style={styles.parcelCopy}>
                <Text style={styles.courier}>{parcel.courier}</Text>
                <Text style={styles.trackingId}>{parcel.id}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: `${parcel.color}18` }]}>
                <Text style={[styles.statusText, { color: parcel.color }]}>{parcel.status}</Text>
              </View>
            </View>
            <Text style={styles.description}>{parcel.description}</Text>
            <View style={styles.divider} />
            <InfoRow
              icon="calendar-clock-outline"
              label={booking ? 'Booked delivery window' : 'Estimated delivery'}
              value={
                booking && slotLabel
                  ? `${formatBookingDate(booking.dateKey)} · ${slotLabel}`
                  : parcel.eta
              }
            />
            <InfoRow icon="store-marker-outline" label="Pickup location" value={parcel.pickupLocation} />
            <InfoRow icon="map-marker-outline" label="Current location" value={parcel.currentLocation} />
          </View>

          {parcel.status === 'Cancelled' ? (
            <View style={styles.cancelledNotice}>
              <MaterialCommunityIcons color={colors.muted} name="information-outline" size={19} />
              <Text style={styles.cancelledText}>
                This demo parcel is marked as cancelled. Contact the courier for details.
              </Text>
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Delivery progress</Text>
            <Text style={styles.demoLabel}>DEMO TRACKING</Text>
          </View>
          <View style={styles.timelineCard}>
            {parcel.checkpoints.map((checkpoint, index) => (
              <View key={checkpoint.status} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View
                    style={[
                      styles.timelineDot,
                      checkpoint.completed && styles.timelineDotDone,
                    ]}
                  >
                    <MaterialCommunityIcons
                      color={checkpoint.completed ? colors.white : colors.muted}
                      name={checkpoint.completed ? 'check' : 'circle-small'}
                      size={15}
                    />
                  </View>
                  {index < parcel.checkpoints.length - 1 ? (
                    <View
                      style={[
                        styles.timelineLine,
                        checkpoint.completed && styles.timelineLineDone,
                      ]}
                    />
                  ) : null}
                </View>
                <View style={styles.timelineCopy}>
                  <View style={styles.timelineTitleRow}>
                    <Text
                      style={[
                        styles.timelineTitle,
                        !checkpoint.completed && styles.pendingTitle,
                      ]}
                    >
                      {checkpoint.status}
                    </Text>
                    <Text style={styles.timelineTime}>{checkpoint.time}</Text>
                  </View>
                  <Text style={styles.timelineDetail}>{checkpoint.detail}</Text>
                  {checkpoint.completed ? (
                    <Text style={styles.timelineLocation}>{checkpoint.location}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>

          {parcel.status !== 'Delivered' && parcel.status !== 'Cancelled' ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/delivery-slot-booking')}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.primaryButtonText}>
                {booking ? 'Manage delivery slot' : 'Choose a delivery slot'}
              </Text>
              <MaterialCommunityIcons color={colors.white} name="arrow-right" size={20} />
            </Pressable>
          ) : null}
          <Text style={styles.disclaimer}>
            Tracking events and locations are sample data. Live courier tracking is not
            configured.
          </Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

type IconName = keyof typeof MaterialCommunityIconsType.glyphMap;

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <MaterialCommunityIcons color={colors.muted} name={icon} size={19} />
      <View style={styles.infoCopy}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 20 },
  header: { alignItems: 'center', flexDirection: 'row', paddingTop: 16 },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 21,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  headerTitle: { color: colors.ink, flex: 1, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  headerSpacer: { width: 42 },
  content: { paddingBottom: 34, paddingTop: 22 },
  parcelCard: { backgroundColor: colors.white, borderRadius: 20, padding: 17 },
  parcelHeader: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  parcelIcon: { alignItems: 'center', borderRadius: 14, height: 49, justifyContent: 'center', width: 49 },
  parcelCopy: { flex: 1, gap: 4 },
  courier: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  trackingId: { color: colors.muted, fontSize: 11 },
  statusBadge: { borderRadius: 8, maxWidth: 115, paddingHorizontal: 8, paddingVertical: 6 },
  statusText: { fontSize: 9, fontWeight: '800', textAlign: 'center' },
  description: { color: colors.ink, fontSize: 13, fontWeight: '700', marginTop: 14 },
  divider: { backgroundColor: colors.border, height: 1, marginVertical: 15 },
  infoRow: { alignItems: 'center', flexDirection: 'row', gap: 10, marginTop: 11 },
  infoCopy: { flex: 1 },
  infoLabel: { color: colors.muted, fontSize: 10 },
  infoValue: { color: colors.ink, fontSize: 12, fontWeight: '600', marginTop: 3 },
  cancelledNotice: { alignItems: 'center', backgroundColor: '#EEEFF3', borderRadius: 12, flexDirection: 'row', gap: 8, marginTop: 12, padding: 12 },
  cancelledText: { color: colors.muted, flex: 1, fontSize: 11, lineHeight: 16 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 11, marginTop: 24 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  demoLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  timelineCard: { backgroundColor: colors.white, borderRadius: 20, padding: 17 },
  timelineRow: { flexDirection: 'row', minHeight: 69 },
  timelineRail: { alignItems: 'center', width: 29 },
  timelineDot: { alignItems: 'center', backgroundColor: colors.border, borderRadius: 14, height: 27, justifyContent: 'center', width: 27 },
  timelineDotDone: { backgroundColor: colors.purple },
  timelineLine: { backgroundColor: colors.border, flex: 1, width: 2 },
  timelineLineDone: { backgroundColor: colors.purpleLight },
  timelineCopy: { flex: 1, paddingLeft: 11, paddingTop: 2 },
  timelineTitleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  timelineTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  pendingTitle: { color: colors.muted },
  timelineTime: { color: colors.muted, fontSize: 9 },
  timelineDetail: { color: colors.muted, fontSize: 10, marginTop: 4 },
  timelineLocation: { color: colors.purple, fontSize: 9, fontWeight: '700', marginTop: 3 },
  primaryButton: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 15,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 17,
    minHeight: 52,
  },
  primaryButtonText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 12, textAlign: 'center' },
  notFound: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingHorizontal: 25 },
  notFoundTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 13 },
  notFoundText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' },
});
