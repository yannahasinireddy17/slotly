import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../services/apiClient';
import { getAvailableSlots, createBooking, rescheduleBooking, type Slot } from '../services/bookingService';
import { getParcels, type Parcel as ApiParcel } from '../services/parcelService';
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

function formatSlotLabel(slot: Slot): string {
  const format = (value: string) => {
    const [hours, minutes] = value.split(':').map(Number);
    const date = new Date(2000, 0, 1, hours, minutes);
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };
  return `${format(slot.startTime)} - ${format(slot.endTime)}`;
}

export function DeliverySlotBookingScreen() {
  const { bookingId: rawBookingId } = useLocalSearchParams<{ bookingId?: string }>();
  const bookingId = typeof rawBookingId === 'string' ? rawBookingId : '';
  const [parcels, setParcels] = useState<ApiParcel[]>([]);
  const [selectedParcelId, setSelectedParcelId] = useState('');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [dates, setDates] = useState<DeliveryDate[]>([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getParcels()
      .then((items) => {
        if (!active) return;
        const eligible = items.filter((item) =>
          item.status !== 'DELIVERED' && item.status !== 'CANCELLED');
        setParcels(eligible);
        setSelectedParcelId(eligible[0]?.id ?? '');
        const nextDates = getDeliveryDates();
        setDates(nextDates);
        setSelectedDate(nextDates[0]?.key ?? '');
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof ApiError
            ? loadError.message
            : 'Unable to load parcels.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    let active = true;
    getAvailableSlots(selectedDate, selectedDate)
      .then((items) => {
        if (active) setSlots(items);
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof ApiError
            ? loadError.message
            : 'Unable to load delivery availability.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const parcel = parcels.find((item) => item.id === selectedParcelId);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);

  const chooseDate = (dateKey: string) => {
    setSelectedDate(dateKey);
    setSelectedSlotId(undefined);
    setError('');
  };

  const chooseSlot = (slot: Slot) => {
    if (slot.availableCapacity <= 0) {
      return;
    }
    setSelectedSlotId(slot.id);
    setError('');
  };

  const confirmBooking = async () => {
    if (!parcel || !selectedSlot) {
      setError('Choose an available time slot to continue.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const booking = bookingId
        ? await rescheduleBooking(bookingId, selectedSlot.id)
        : await createBooking(parcel.id, selectedSlot.id);
      router.push({
        pathname: '/booking-confirmation',
        params: { bookingId: booking.id },
      });
    } catch (bookingError) {
      setError(bookingError instanceof ApiError
        ? bookingError.message
        : 'The delivery slot could not be booked.');
      const refreshed = await getAvailableSlots(selectedDate, selectedDate);
      setSlots(refreshed);
    } finally {
      setSubmitting(false);
    }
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
            <Text style={styles.courier}>{parcel?.courierName ?? 'No parcel available'}</Text>
            <Text style={styles.trackingId}>{parcel?.trackingId ?? 'Add a parcel first'}</Text>
            <Text style={styles.parcelEta}>
              {parcel ? 'Ready to schedule' : 'Try again later'}
            </Text>
          </View>
        </View>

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
          <Text style={styles.mockLabel}>LIVE AVAILABILITY</Text>
        </View>
        <View style={styles.slotList}>
          {slots.map((slot) => {
            const isSelected = slot.id === selectedSlotId;
            return (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: slot.availableCapacity <= 0, selected: isSelected }}
                disabled={slot.availableCapacity <= 0}
                key={slot.id}
                onPress={() => chooseSlot(slot)}
                style={[
                  styles.slotCard,
                  isSelected && styles.selectedSlotCard,
                  slot.availableCapacity <= 0 && styles.disabledSlotCard,
                ]}
              >
                <View
                  style={[
                    styles.radio,
                    isSelected && styles.selectedRadio,
                    slot.availableCapacity <= 0 && styles.disabledRadio,
                  ]}
                >
                  {isSelected ? <View style={styles.radioDot} /> : null}
                </View>
                <Text style={[styles.slotLabel, slot.availableCapacity <= 0 && styles.disabledText]}>
                  {formatSlotLabel(slot)}
                </Text>
                <Text
                  style={[
                    styles.slotAvailability,
                    slot.availableCapacity <= 0 && styles.disabledText,
                  ]}
                >
                  {slot.availableCapacity > 0
                    ? `${slot.availableCapacity} of ${slot.capacity} available`
                    : 'Unavailable'}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Pressable
          accessibilityRole="button"
          disabled={!selectedSlot || submitting || loading}
          onPress={confirmBooking}
          style={({ pressed }) => [
            styles.confirmButton,
            (!selectedSlot || submitting) && styles.disabledConfirmButton,
            pressed && selectedSlot && !submitting && styles.pressed,
          ]}
        >
          <Text style={styles.confirmButtonText}>
            {submitting ? 'Booking...' : 'Confirm delivery slot'}
          </Text>
          <MaterialCommunityIcons color={colors.white} name="arrow-right" size={20} />
        </Pressable>
        <Text style={styles.disclaimer}>
          Booking availability is checked by the Slotly API and may change if another
          customer reserves the slot.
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
