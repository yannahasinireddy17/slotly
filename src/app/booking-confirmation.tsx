import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parcelsAwaitingSlot } from '../constants/mockData';
import {
  getBookingById,
  getDeliverySlotLabel,
} from '../services/deliverySlotService';
import { colors } from '../theme/colors';

function formatBookingDate(dateKey: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export default function BookingConfirmationScreen() {
  const { bookingId: rawBookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = typeof rawBookingId === 'string' ? rawBookingId : '';
  const booking = bookingId ? getBookingById(bookingId) : undefined;
  const parcel = booking
    ? parcelsAwaitingSlot.find((candidate) => candidate.id === booking.parcelId)
    : undefined;
  const slotLabel = booking ? getDeliverySlotLabel(booking.slotId) : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.successIcon}>
          <MaterialCommunityIcons
            color={colors.success}
            name={booking && parcel && slotLabel ? 'check' : 'alert-outline'}
            size={40}
          />
        </View>
        <Text style={styles.title}>
          {booking && parcel && slotLabel ? 'Your slot is confirmed' : 'Booking details unavailable'}
        </Text>
        <Text style={styles.description}>
          {booking && parcel && slotLabel
            ? 'Your delivery time has been saved in this demo.'
            : 'This booking could not be loaded. Return to deliveries and try again.'}
        </Text>

        {booking && parcel && slotLabel ? (
          <View style={styles.bookingCard}>
            <View style={styles.bookingRow}>
              <MaterialCommunityIcons
                color={colors.purple}
                name="package-variant-closed"
                size={21}
              />
              <View style={styles.bookingCopy}>
                <Text style={styles.bookingLabel}>PARCEL</Text>
                <Text style={styles.bookingValue}>{parcel.id}</Text>
                <Text style={styles.bookingMeta}>{parcel.courier}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.bookingRow}>
              <MaterialCommunityIcons
                color={colors.purple}
                name="calendar-clock-outline"
                size={21}
              />
              <View style={styles.bookingCopy}>
                <Text style={styles.bookingLabel}>DELIVERY WINDOW</Text>
                <Text style={styles.bookingValue}>{formatBookingDate(booking.dateKey)}</Text>
                <Text style={styles.bookingMeta}>{slotLabel}</Text>
              </View>
            </View>
            <View style={styles.confirmationId}>
              <Text style={styles.confirmationLabel}>DEMO BOOKING ID</Text>
              <Text style={styles.confirmationValue}>{booking.id}</Text>
            </View>
          </View>
        ) : null}

        <Text style={styles.disclaimer}>
          This is a local demo confirmation, not a courier or backend confirmation. Demo
          bookings are cleared when the app restarts.
        </Text>

        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/home')}
          style={({ pressed }) => [styles.doneButton, pressed && styles.pressed]}
        >
          <Text style={styles.doneButtonText}>Back to deliveries</Text>
          <MaterialCommunityIcons color={colors.white} name="arrow-right" size={20} />
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 24 },
  content: { flex: 1, justifyContent: 'center', paddingBottom: 25 },
  successIcon: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: '#E8F8F1',
    borderRadius: 38,
    height: 76,
    justifyContent: 'center',
    width: 76,
  },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 22, textAlign: 'center' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8, textAlign: 'center' },
  bookingCard: { backgroundColor: colors.white, borderRadius: 20, marginTop: 28, padding: 18 },
  bookingRow: { alignItems: 'center', flexDirection: 'row', gap: 13 },
  bookingCopy: { flex: 1 },
  bookingLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  bookingValue: { color: colors.ink, fontSize: 14, fontWeight: '800', marginTop: 5 },
  bookingMeta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  divider: { backgroundColor: colors.border, height: 1, marginVertical: 16 },
  confirmationId: { backgroundColor: colors.lavender, borderRadius: 12, marginTop: 18, padding: 12 },
  confirmationLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  confirmationValue: { color: colors.purple, fontSize: 12, fontWeight: '800', marginTop: 5 },
  disclaimer: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 15, textAlign: 'center' },
  doneButton: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    marginTop: 24,
    minHeight: 55,
  },
  doneButtonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
});
