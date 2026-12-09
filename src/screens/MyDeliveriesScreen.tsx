import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../services/apiClient';
import {
  getParcels,
  toManagedParcel,
  type ManagedParcel,
} from '../services/parcelService';
import {
  cancelBooking,
  getBookings,
  type Booking,
} from '../services/bookingService';
import { colors } from '../theme/colors';

const filters = ['All Parcels', 'Upcoming', 'Out for Delivery', 'Delivered', 'Cancelled'] as const;
type Filter = (typeof filters)[number];

function matchesFilter(parcel: ManagedParcel, filter: Filter) {
  switch (filter) {
    case 'Upcoming':
      return parcel.status !== 'Delivered' && parcel.status !== 'Cancelled';
    case 'Out for Delivery':
      return parcel.status === 'Out for delivery';
    case 'Delivered':
      return parcel.status === 'Delivered';
    case 'Cancelled':
      return parcel.status === 'Cancelled';
    default:
      return true;
  }
}

export function MyDeliveriesScreen() {
  const [activeFilter, setActiveFilter] = useState<Filter>('All Parcels');
  const [query, setQuery] = useState('');
  const [parcels, setParcels] = useState<ManagedParcel[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      setError('');
      getParcels()
        .then((items) => {
          if (active) setParcels(items.map(toManagedParcel));
        })
        .catch((loadError) => {
          if (active) {
            setError(loadError instanceof ApiError
              ? loadError.message
              : 'Unable to load your deliveries.');
          }
        })
        .finally(() => {
          if (active) setLoading(false);
        });
      getBookings()
        .then((items) => {
          if (active) setBookings(items);
        })
        .catch((loadError) => {
          if (active) {
            setError(loadError instanceof ApiError
              ? loadError.message
              : 'Unable to load bookings.');
          }
        });
      return () => {
        active = false;
      };
    }, []),
  );
  const filteredParcels = parcels.filter((parcel) => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    const matchesSearch =
      !normalizedQuery ||
      `${parcel.id} ${parcel.courier} ${parcel.description}`
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    return matchesFilter(parcel, activeFilter) && matchesSearch;
  });

  const openParcel = (trackingId: string) => {
    router.push({ pathname: '/parcel/[trackingId]', params: { trackingId } });
  };

  const cancelParcelBooking = async (bookingId: string) => {
    try {
      await cancelBooking(bookingId);
      setBookings(await getBookings());
      setError('');
    } catch (cancelError) {
      setError(cancelError instanceof ApiError
        ? cancelError.message
        : 'Unable to cancel the delivery booking.');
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
        <View style={styles.headerCopy}>
          <Text style={styles.eyebrow}>YOUR PARCELS</Text>
          <Text style={styles.title}>My Deliveries</Text>
        </View>
        <Pressable
          accessibilityLabel="Add a parcel"
          accessibilityRole="button"
          onPress={() => router.push('/parcel-management')}
          style={styles.addButton}
        >
          <MaterialCommunityIcons color={colors.white} name="plus" size={22} />
        </Pressable>
      </View>

      <View style={styles.searchBox}>
        <MaterialCommunityIcons color={colors.muted} name="magnify" size={20} />
        <TextInput
          onChangeText={setQuery}
          placeholder="Search tracking ID or courier"
          placeholderTextColor="#A0A3B4"
          style={styles.searchInput}
          value={query}
        />
        {query ? (
          <Pressable
            accessibilityLabel="Clear search"
            accessibilityRole="button"
            onPress={() => setQuery('')}
          >
            <MaterialCommunityIcons color={colors.muted} name="close-circle" size={19} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.filterList}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {filters.map((filter) => {
          const selected = filter === activeFilter;
          return (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected }}
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={[styles.filterChip, selected && styles.selectedFilterChip]}
            >
              <Text style={[styles.filterText, selected && styles.selectedFilterText]}>
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>{activeFilter}</Text>
        <Text style={styles.resultsCount}>{filteredParcels.length} parcels</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.parcelList}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Loading deliveries...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Unable to load deliveries</Text>
            <Text style={styles.emptyDescription}>{error}</Text>
          </View>
        ) : filteredParcels.length ? (
          filteredParcels.map((parcel) => (
            <Pressable
              accessibilityLabel={`View ${parcel.id} from ${parcel.courier}`}
              accessibilityRole="button"
              key={parcel.id}
              onPress={() => openParcel(parcel.id)}
              style={({ pressed }) => [styles.parcelCard, pressed && styles.pressed]}
            >
              <View style={[styles.parcelIcon, { backgroundColor: `${parcel.color}18` }]}>
                <MaterialCommunityIcons color={parcel.color} name={parcel.icon} size={23} />
              </View>
              <View style={styles.parcelCopy}>
                <Text style={styles.courier}>{parcel.courier}</Text>
                <Text style={styles.trackingId}>{parcel.id}</Text>
                <Text style={styles.parcelEta}>{parcel.eta}</Text>
              </View>
              <MaterialCommunityIcons color={colors.muted} name="chevron-right" size={20} />
            </Pressable>
          ))
        ) : (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <MaterialCommunityIcons color={colors.purple} name="package-variant" size={29} />
            </View>
            <Text style={styles.emptyTitle}>No parcels found</Text>
            <Text style={styles.emptyDescription}>
              Try another filter or search, or add a parcel to your list.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/parcel-management')}
              style={styles.emptyButton}
            >
              <Text style={styles.emptyButtonText}>Add a parcel</Text>
            </Pressable>
          </View>
        )}
        {bookings.length ? (
          <View style={styles.bookingSection}>
            <Text style={styles.resultsTitle}>Delivery bookings</Text>
            {bookings.map((booking) => (
              <View key={booking.id} style={styles.bookingCard}>
                <Text style={styles.bookingStatus}>{booking.status}</Text>
                <Text style={styles.trackingId}>
                  {booking.slot.date} · {booking.slot.startTime}-{booking.slot.endTime}
                </Text>
                {booking.status === 'ACTIVE' ? (
                  <View style={styles.bookingActions}>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.push({
                        pathname: '/delivery-slot-booking',
                        params: { bookingId: booking.id },
                      })}
                      style={styles.rescheduleButton}
                    >
                      <Text style={styles.rescheduleText}>Reschedule</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => void cancelParcelBooking(booking.id)}
                      style={styles.cancelButton}
                    >
                      <Text style={styles.cancelText}>Cancel</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
        <Text style={styles.demoNote}>
          Tracking records come from the Slotly API. External courier updates appear only
          when configured.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 20 },
  header: { alignItems: 'center', flexDirection: 'row', paddingTop: 15 },
  backButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 21,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  headerCopy: { flex: 1, marginLeft: 12 },
  eyebrow: { color: colors.purple, fontSize: 9, fontWeight: '800', letterSpacing: 1.2 },
  title: { color: colors.ink, fontSize: 23, fontWeight: '800', marginTop: 2 },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.purple,
    borderRadius: 15,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  searchBox: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 9,
    marginTop: 19,
    minHeight: 48,
    paddingHorizontal: 13,
  },
  searchInput: { color: colors.ink, flex: 1, fontSize: 13, minHeight: 46 },
  filterList: { gap: 8, paddingVertical: 15 },
  filterChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    justifyContent: 'center',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  selectedFilterChip: { backgroundColor: colors.navy, borderColor: colors.navy },
  filterText: { color: colors.muted, fontSize: 11, fontWeight: '700' },
  selectedFilterText: { color: colors.white },
  resultsHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 },
  resultsTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  resultsCount: { color: colors.muted, fontSize: 11 },
  parcelList: { paddingBottom: 28 },
  bookingSection: { marginTop: 18 },
  bookingCard: { backgroundColor: colors.white, borderRadius: 17, marginTop: 10, padding: 14 },
  bookingStatus: { color: colors.purple, fontSize: 11, fontWeight: '800', marginBottom: 6 },
  bookingActions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  rescheduleButton: { backgroundColor: colors.lavender, borderRadius: 10, paddingHorizontal: 13, paddingVertical: 9 },
  rescheduleText: { color: colors.purple, fontSize: 11, fontWeight: '800' },
  cancelButton: { borderColor: '#E2A5AC', borderRadius: 10, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 9 },
  cancelText: { color: '#C94B5C', fontSize: 11, fontWeight: '800' },
  parcelCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 17,
    flexDirection: 'row',
    gap: 11,
    marginTop: 10,
    padding: 13,
  },
  parcelIcon: { alignItems: 'center', borderRadius: 13, height: 46, justifyContent: 'center', width: 46 },
  parcelCopy: { flex: 1, gap: 3 },
  courier: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  trackingId: { color: colors.muted, fontSize: 10 },
  parcelEta: { color: colors.purple, fontSize: 10, fontWeight: '700', marginTop: 2 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.99 }] },
  emptyState: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 55 },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 15 },
  emptyDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 6, textAlign: 'center' },
  emptyButton: { backgroundColor: colors.lavender, borderRadius: 12, marginTop: 15, paddingHorizontal: 17, paddingVertical: 10 },
  emptyButtonText: { color: colors.purple, fontSize: 12, fontWeight: '800' },
  demoNote: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 18, textAlign: 'center' },
});
