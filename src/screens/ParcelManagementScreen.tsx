import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '../components/PrimaryButton';
import { colors } from '../theme/colors';

const timeline = [
  { title: 'Parcel picked up', detail: 'SwiftShip received your parcel', time: 'Today, 8:42 AM', icon: 'package-variant-closed', done: true },
  { title: 'In transit', detail: 'Parcel is moving to your local hub', time: 'Today, 1:15 PM', icon: 'truck-fast-outline', done: true },
  { title: 'Out for delivery', detail: 'Your agent is on the way', time: 'Tomorrow', icon: 'map-marker-path', done: false },
  { title: 'Delivered', detail: 'Delivery confirmation will appear here', time: 'Pending', icon: 'check-circle-outline', done: false },
] as const;

export function ParcelManagementScreen() {
  const [trackingId, setTrackingId] = useState('');
  const [submittedId, setSubmittedId] = useState('SLY-2849-103');
  const [error, setError] = useState('');

  const addParcel = () => {
    const normalized = trackingId.trim().toUpperCase();
    if (normalized.length < 6) {
      setError('Enter a valid tracking ID to add your parcel.');
      return;
    }
    setError('');
    setSubmittedId(normalized);
    setTrackingId('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <MaterialCommunityIcons color={colors.ink} name="arrow-left" size={22} />
        </Pressable>
        <Text style={styles.headerTitle}>Parcel details</Text>
        <View style={styles.headerSpacer} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.addCard}>
          <View style={styles.addIcon}>
            <MaterialCommunityIcons color={colors.purple} name="barcode-scan" size={24} />
          </View>
          <View style={styles.addCopy}>
            <Text style={styles.addTitle}>Add a parcel</Text>
            <Text style={styles.addDescription}>Enter the tracking ID from your courier.</Text>
          </View>
          <TextInput
            autoCapitalize="characters"
            onChangeText={setTrackingId}
            placeholder="e.g. SLY-1234"
            placeholderTextColor="#A0A3B4"
            style={styles.input}
            value={trackingId}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <PrimaryButton icon="plus" label="Add parcel" onPress={addParcel} />
        </View>

        <Text style={styles.sectionLabel}>CURRENT PARCEL</Text>
        <View style={styles.parcelCard}>
          <View style={styles.parcelTop}>
            <View style={styles.parcelIcon}>
              <MaterialCommunityIcons color={colors.purple} name="package-variant-closed" size={27} />
            </View>
            <View style={styles.parcelCopy}>
              <Text style={styles.courier}>SwiftShip Logistics</Text>
              <Text style={styles.tracking}>{submittedId}</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>IN TRANSIT</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <MaterialCommunityIcons color={colors.muted} name="calendar-clock-outline" size={19} />
            <View>
              <Text style={styles.infoLabel}>Estimated delivery</Text>
              <Text style={styles.infoValue}>Tomorrow, 10:00 AM - 12:00 PM</Text>
            </View>
          </View>
          <View style={styles.infoRow}>
            <MaterialCommunityIcons color={colors.muted} name="map-marker-outline" size={19} />
            <View>
              <Text style={styles.infoLabel}>Delivering to</Text>
              <Text style={styles.infoValue}>24 Park Avenue, Downtown</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionLabel}>DELIVERY TIMELINE</Text>
        <View style={styles.timelineCard}>
          {timeline.map((item, index) => (
            <View key={item.title} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                <View style={[styles.timelineDot, item.done && styles.timelineDotDone]}>
                  <MaterialCommunityIcons color={item.done ? colors.white : colors.muted} name={item.icon} size={14} />
                </View>
                {index < timeline.length - 1 ? <View style={[styles.line, item.done && styles.lineDone]} /> : null}
              </View>
              <View style={styles.timelineCopy}>
                <View style={styles.timelineTitleRow}>
                  <Text style={[styles.timelineTitle, !item.done && styles.pendingTitle]}>{item.title}</Text>
                  <Text style={styles.timelineTime}>{item.time}</Text>
                </View>
                <Text style={styles.timelineDetail}>{item.detail}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 20 },
  header: { alignItems: 'center', flexDirection: 'row', paddingTop: 16 },
  backButton: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 21, height: 42, justifyContent: 'center', width: 42 },
  headerTitle: { color: colors.ink, flex: 1, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  headerSpacer: { width: 42 },
  content: { paddingBottom: 32, paddingTop: 24 },
  addCard: { backgroundColor: colors.white, borderRadius: 22, padding: 18 },
  addIcon: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 14, height: 48, justifyContent: 'center', width: 48 },
  addCopy: { marginTop: 14 },
  addTitle: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  addDescription: { color: colors.muted, fontSize: 12, marginTop: 4 },
  input: { borderColor: colors.border, borderRadius: 13, borderWidth: 1, color: colors.ink, fontSize: 14, marginTop: 15, minHeight: 52, paddingHorizontal: 14 },
  error: { color: '#C94B5C', fontSize: 12, marginTop: 8 },
  sectionLabel: { color: colors.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.4, marginBottom: 10, marginTop: 25 },
  parcelCard: { backgroundColor: colors.white, borderRadius: 22, padding: 18 },
  parcelTop: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  parcelIcon: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 15, height: 52, justifyContent: 'center', width: 52 },
  parcelCopy: { flex: 1, gap: 4 },
  courier: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  tracking: { color: colors.muted, fontSize: 12 },
  statusBadge: { backgroundColor: '#FFF1DF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 6 },
  statusText: { color: '#D7811A', fontSize: 9, fontWeight: '800' },
  divider: { backgroundColor: colors.border, height: 1, marginVertical: 17 },
  infoRow: { alignItems: 'center', flexDirection: 'row', gap: 11, marginTop: 13 },
  infoLabel: { color: colors.muted, fontSize: 11 },
  infoValue: { color: colors.ink, fontSize: 13, fontWeight: '600', marginTop: 3 },
  timelineCard: { backgroundColor: colors.white, borderRadius: 22, padding: 18 },
  timelineRow: { flexDirection: 'row', minHeight: 73 },
  timelineRail: { alignItems: 'center', width: 30 },
  timelineDot: { alignItems: 'center', backgroundColor: colors.border, borderRadius: 15, height: 28, justifyContent: 'center', width: 28 },
  timelineDotDone: { backgroundColor: colors.purple },
  line: { backgroundColor: colors.border, flex: 1, width: 2 },
  lineDone: { backgroundColor: colors.purpleLight },
  timelineCopy: { flex: 1, paddingLeft: 12, paddingTop: 2 },
  timelineTitleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  timelineTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' },
  pendingTitle: { color: colors.muted },
  timelineTime: { color: colors.muted, fontSize: 10 },
  timelineDetail: { color: colors.muted, fontSize: 11, marginTop: 5 },
});
