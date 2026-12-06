import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parcelsAwaitingSlot } from '../constants/mockData';
import {
  bookDeliverySlot,
  getActiveBooking,
  getAvailableDeliverySlots,
  type DeliverySlot,
} from '../services/deliverySlotService';
import { colors } from '../theme/colors';

type DeliveryDate = {
  key: string;
  weekday: string;
  month: string;
  day: string;
};

function getDeliveryDates(): DeliveryDate[] {
  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() + index + 1);

    return {
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      weekday: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      month: new Intl.DateTimeFormat('en-US', { month: 'short' }).format(date),
      day: String(date.getDate()),
    };
  });
}

export function DeliverySlotBookingScreen() {
  const dates = useMemo(() => getDeliveryDates(), []);
  const [selectedDate, setSelectedDate] = useState(dates[0].key);
  const [selectedSlotId, setSelectedSlotId] = useState<string>();
  const [error, setError] = useState('');
  const parcel = parcelsAwaitingSlot[0];
  const activeBooking = parcel ? getActiveBooking(parcel.id) : undefined;
  const slots = useMemo(
    () => getAvailableDeliverySlots(selectedDate),
    [selectedDate],
  );
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);

  const chooseDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setSelectedSlotId(undefined);
    setError('');
  };

  const chooseSlot = (slot: DeliverySlot) => {
    if (!slot.available || activeBooking) {
      return;
    }
    setSelectedSlotId(slot.id);
    setError('');
  };

  const confirmBooking = () => {
    if (!parcel || !selectedSlot) {
      setError('Choose an available time slot to continue.');
      return;
    }

    const result = bookDeliverySlot(parcel.id, selectedDate, selectedSlot.id);
    if (!result.success) {
      setError(result.message);
      return;
    }

    router.push({
      pathname: '/booking-confirmation',
      params: { bookingId: result.booking.id },
    });
  };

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
        <Text style={styles.headerTitle}>Choose a delivery slot</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.introTitle}>Your parcel, your schedule.</Text>
        <Text style={styles.introDescription}>
          Select a convenient day and an available delivery window.
        </Text>

        <View style={styles.parcelCard}>
          <View style={styles.parcelIcon}>
            <MaterialCommunityIcons
              color={colors.purple}
              name="package-variant-closed"
              size={24}
            />
          </View>
          <View style={styles.parcelDetails}>
            <Text style={styles.courier}>{parcel?.courier ?? 'No parcel available'}</Text>
            <Text style={styles.trackingId}>{parcel?.id ?? 'Try again later'}</Text>
            <Text style={styles.parcelEta}>{parcel?.eta}</Text>
          </View>
        </View>

        {activeBooking ? (
          <View style={styles.existingBooking}>
            <MaterialCommunityIcons
              color={colors.success}
              name="check-circle-outline"
              size={20}
            />
            <Text style={styles.existingBookingText}>
              This parcel already has an active slot. Rescheduling will be available in a
              later module.
            </Text>
          </View>
        ) : null}

        <Text style={styles.sectionTitle}>Select a date</Text>
        <ScrollView
          contentContainerStyle={styles.dateList}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {dates.map((date) => {
            const isSelected = date.key === selectedDate;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                key={date.key}
                onPress={() => chooseDate(date.key)}
                style={[styles.dateCard, isSelected && styles.selectedDateCard]}
              >
                <Text style={[styles.dateWeekday, isSelected && styles.selectedDateText]}>
                  {date.weekday}
                </Text>
                <Text style={[styles.dateDay, isSelected && styles.selectedDateText]}>
                  {date.day}
                </Text>
                <Text style={[styles.dateMonth, isSelected && styles.selectedDateText]}>
                  {date.month}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.slotHeader}>
          <Text style={styles.sectionTitle}>Available time slots</Text>
          <Text style={styles.mockLabel}>DEMO AVAILABILITY</Text>
        </View>
        <View style={styles.slotList}>
          {slots.map((slot) => {
            const isSelected = slot.id === selectedSlotId;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: !slot.available, selected: isSelected }}
                disabled={!slot.available || Boolean(activeBooking)}
                key={slot.id}
                onPress={() => chooseSlot(slot)}
                style={[
                  styles.slotCard,
                  isSelected && styles.selectedSlotCard,
                  !slot.available && styles.disabledSlotCard,
                ]}
              >
                <View
                  style={[
                    styles.radio,
                    isSelected && styles.selectedRadio,
                    !slot.available && styles.disabledRadio,
                  ]}
                >
                  {isSelected ? <View style={styles.radioDot} /> : null}
                </View>
                <Text style={[styles.slotLabel, !slot.available && styles.disabledText]}>
                  {slot.label}
                </Text>
                <Text
                  style={[
                    styles.slotAvailability,
                    !slot.available && styles.disabledText,
                  ]}
                >
                  {slot.available ? 'Available' : 'Unavailable'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={!selectedSlot || Boolean(activeBooking)}
          onPress={confirmBooking}
          style={({ pressed }) => [
            styles.confirmButton,
            (!selectedSlot || activeBooking) && styles.disabledConfirmButton,
            pressed && selectedSlot && !activeBooking && styles.pressed,
          ]}
        >
          <Text style={styles.confirmButtonText}>Confirm delivery slot</Text>
          <MaterialCommunityIcons color={colors.white} name="arrow-right" size={20} />
        </Pressable>
        <Text style={styles.disclaimer}>
          Demo only: bookings are kept in memory on this device. No courier or backend
          confirmation is configured.
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/parcel-management')}
          style={styles.trackingLink}
        >
          <Text style={styles.trackingLinkText}>View parcel tracking details</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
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
  headerTitle: { color: colors.ink, flex: 1, fontSize: 17, fontWeight: '800', textAlign: 'center' },
  headerSpacer: { width: 42 },
  content: { paddingBottom: 30, paddingTop: 24 },
  introTitle: { color: colors.ink, fontSize: 25, fontWeight: '800', letterSpacing: -0.5 },
  introDescription: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 7 },
  parcelCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
    padding: 14,
  },
  parcelIcon: {
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 14,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  parcelDetails: { flex: 1, gap: 3 },
  courier: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  trackingId: { color: colors.muted, fontSize: 11 },
  parcelEta: { color: colors.purple, fontSize: 11, fontWeight: '700', marginTop: 2 },
  existingBooking: {
    alignItems: 'center',
    backgroundColor: '#E8F8F1',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
    padding: 12,
  },
  existingBookingText: { color: '#25835D', flex: 1, fontSize: 12, lineHeight: 18 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  dateList: { gap: 10, paddingVertical: 13 },
  dateCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    minWidth: 62,
    paddingHorizontal: 10,
    paddingVertical: 11,
  },
  selectedDateCard: { backgroundColor: colors.purple, borderColor: colors.purple },
  dateWeekday: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  dateDay: { color: colors.ink, fontSize: 20, fontWeight: '800', marginTop: 5 },
  dateMonth: { color: colors.muted, fontSize: 10, marginTop: 1 },
  selectedDateText: { color: colors.white },
  slotHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 },
  mockLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  slotList: { gap: 9, marginTop: 12 },
  slotCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    minHeight: 55,
    paddingHorizontal: 13,
  },
  selectedSlotCard: { backgroundColor: colors.lavender, borderColor: colors.purple },
  disabledSlotCard: { backgroundColor: '#F1F1F4', borderColor: '#E7E7EB' },
  radio: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1.5,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  selectedRadio: { borderColor: colors.purple },
  disabledRadio: { backgroundColor: '#E4E4E8' },
  radioDot: { backgroundColor: colors.purple, borderRadius: 5, height: 10, width: 10 },
  slotLabel: { color: colors.ink, flex: 1, fontSize: 13, fontWeight: '700', marginLeft: 11 },
  slotAvailability: { color: colors.success, fontSize: 10, fontWeight: '700' },
  disabledText: { color: '#A0A3B4' },
  error: { color: '#C94B5C', fontSize: 12, marginTop: 12 },
  confirmButton: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 9,
    justifyContent: 'center',
    marginTop: 18,
    minHeight: 55,
  },
  disabledConfirmButton: { backgroundColor: '#B9B2D6' },
  confirmButtonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 10, textAlign: 'center' },
  trackingLink: { alignSelf: 'center', padding: 12 },
  trackingLinkText: { color: colors.purple, fontSize: 12, fontWeight: '800' },
});
