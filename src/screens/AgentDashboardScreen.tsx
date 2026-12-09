import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  acceptAgentAssignment,
  getAgentAssignments,
  deliverAgentAssignment,
  rejectAgentAssignment,
  type AgentAssignment,
} from '../services/agentService';
import { ApiError } from '../services/apiClient';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme/colors';

type UiAssignment = {
  id: string;
  trackingId: string;
  recipient: string;
  address: string;
  slot: string;
  deliveryPreference: string;
  status: 'pending' | 'accepted' | 'delivered' | 'rejected';
};

function mapAssignment(assignment: AgentAssignment): UiAssignment {
  return {
    id: assignment.id,
    trackingId: assignment.trackingId,
    recipient: 'Assigned customer',
    address: 'Address available in parcel details',
    slot: assignment.bookingId ? 'Booked delivery slot' : 'Slot pending',
    deliveryPreference: 'View parcel details',
    status: assignment.assignmentStatus === 'ASSIGNED'
      ? 'pending'
      : assignment.assignmentStatus === 'ACCEPTED'
        ? 'accepted'
        : assignment.assignmentStatus === 'COMPLETED'
          ? 'delivered'
          : 'rejected',
  };
}

export function AgentDashboardScreen() {
  const { role } = useAuth();
  const [assignments, setAssignments] = useState<UiAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const authorized = role === 'DELIVERY_AGENT';

  useEffect(() => {
    if (!authorized) {
      router.replace('/role-selection');
      return;
    }
    let active = true;
    getAgentAssignments()
      .then((items) => {
        if (active) setAssignments(items.map(mapAssignment));
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof ApiError
            ? loadError.message
            : 'Unable to load assigned deliveries.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authorized]);

  const runAssignmentAction = async (
    action: (assignmentId: string) => Promise<AgentAssignment>,
    assignmentId: string,
  ) => {
    try {
      const updated = await action(assignmentId);
      setAssignments((current) =>
        current.map((item) => item.id === assignmentId ? mapAssignment(updated) : item));
      setError('');
    } catch (actionError) {
      setError(actionError instanceof ApiError
        ? actionError.message
        : 'The delivery could not be updated.');
    }
  };

  const pendingCount = assignments.filter((item) => item.status === 'pending').length;
  const deliveredCount = assignments.filter((item) => item.status === 'delivered').length;

  if (!authorized) {
    return <SafeAreaView style={styles.container} />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Ready for the day?</Text>
            <Text style={styles.title}>Your route</Text>
          </View>
          <Pressable
            accessibilityLabel="Open profile"
            accessibilityRole="button"
            onPress={() => router.push('/profile')}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>DA</Text>
          </Pressable>
        </View>

        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>TODAY’S DELIVERIES</Text>
          <Text style={styles.summaryNumber}>{assignments.length - deliveredCount}</Text>
          <Text style={styles.summaryMeta}>Assigned to your delivery route</Text>
          <MaterialCommunityIcons
            color={colors.purpleLight}
            name="map-marker-path"
            size={92}
            style={styles.mapIcon}
          />
        </View>

        <View style={styles.metrics}>
          <MetricCard icon="clock-outline" label="Pending requests" value={pendingCount} />
          <MetricCard
            icon="check-circle-outline"
            label="Completed today"
            value={deliveredCount}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Delivery schedule</Text>
          <Text style={styles.demoLabel}>API ASSIGNMENTS</Text>
        </View>
        {loading ? (
          <Text style={styles.error}>Loading assigned deliveries...</Text>
        ) : assignments.length === 0 ? (
          <Text style={styles.error}>No assigned deliveries.</Text>
        ) : assignments.map((assignment) => (
          <AssignmentCard
            assignment={assignment}
            key={assignment.id}
            onAccept={() => runAssignmentAction(acceptAgentAssignment, assignment.id)}
            onDecline={() => runAssignmentAction(rejectAgentAssignment, assignment.id)}
            onDelivered={() =>
              runAssignmentAction(deliverAgentAssignment, assignment.id)
            }
            onOpen={() =>
              router.push({
                pathname: '/parcel/[trackingId]',
                params: { trackingId: assignment.trackingId },
              })
            }
          />
        ))}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Text style={styles.disclaimer}>
          Agent assignments and status updates are provided and authorized by the
          Slotly API.
        </Text>
      </ScrollView>

      <View style={styles.navBar}>
        <Pressable
          accessibilityLabel="Agent dashboard"
          accessibilityRole="button"
          onPress={() => router.replace('/agent')}
          style={styles.navItem}
        >
          <MaterialCommunityIcons color={colors.purple} name="view-dashboard" size={22} />
          <Text style={styles.navLabelActive}>Route</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Notifications"
          accessibilityRole="button"
          onPress={() => router.push('/notifications')}
          style={styles.navItem}
        >
          <MaterialCommunityIcons color={colors.muted} name="bell-outline" size={22} />
          <Text style={styles.navLabel}>Updates</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Profile"
          accessibilityRole="button"
          onPress={() => router.push('/profile')}
          style={styles.navItem}
        >
          <MaterialCommunityIcons color={colors.muted} name="account-outline" size={22} />
          <Text style={styles.navLabel}>Profile</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: number;
}) {
  return (
    <View style={styles.metricCard}>
      <MaterialCommunityIcons color={colors.purple} name={icon} size={22} />
      <Text style={styles.metricNumber}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function AssignmentCard({
  assignment,
  onAccept,
  onDecline,
  onDelivered,
  onOpen,
}: {
  assignment: UiAssignment;
  onAccept: () => void;
  onDecline: () => void;
  onDelivered: () => void;
  onOpen: () => void;
}) {
  const statusLabel = {
    pending: 'REQUESTED',
    accepted: 'ACCEPTED',
    delivered: 'DELIVERED',
    rejected: 'DECLINED',
  }[assignment.status];

  return (
    <View style={styles.assignmentCard}>
      <View style={styles.assignmentHeader}>
        <View style={styles.assignmentIcon}>
          <MaterialCommunityIcons color={colors.purple} name="package-variant-closed" size={21} />
        </View>
        <View style={styles.assignmentCopy}>
          <Text style={styles.recipient}>{assignment.recipient}</Text>
          <Text style={styles.trackingId}>{assignment.trackingId}</Text>
        </View>
        <Text style={[styles.assignmentStatus, assignment.status === 'delivered' && styles.deliveredStatus]}>
          {statusLabel}
        </Text>
      </View>
      <Text style={styles.address}>{assignment.address}</Text>
      <View style={styles.preferenceRow}>
        <MaterialCommunityIcons color={colors.muted} name="calendar-clock-outline" size={16} />
        <Text style={styles.assignmentMeta}>{assignment.slot}</Text>
      </View>
      <View style={styles.preferenceRow}>
        <MaterialCommunityIcons color={colors.muted} name="account-heart-outline" size={16} />
        <Text style={styles.assignmentMeta}>Preference: {assignment.deliveryPreference}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onOpen} style={styles.detailLink}>
        <Text style={styles.detailLinkText}>View parcel tracking</Text>
        <MaterialCommunityIcons color={colors.purple} name="arrow-right" size={16} />
      </Pressable>
      {assignment.status === 'pending' ? (
        <View style={styles.actionRow}>
          <Pressable accessibilityRole="button" onPress={onDecline} style={styles.declineButton}>
            <Text style={styles.declineText}>Decline</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onAccept} style={styles.acceptButton}>
            <Text style={styles.acceptText}>Accept delivery</Text>
          </Pressable>
        </View>
      ) : null}
      {assignment.status === 'accepted' ? (
        <Pressable accessibilityRole="button" onPress={onDelivered} style={styles.acceptButton}>
          <Text style={styles.acceptText}>Mark as delivered</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 22 },
  content: { paddingBottom: 110 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingTop: 22 },
  greeting: { color: colors.muted, fontSize: 13 },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 4 },
  avatar: { alignItems: 'center', backgroundColor: colors.navy, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  avatarText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  summaryCard: { backgroundColor: colors.navy, borderRadius: 23, marginTop: 25, overflow: 'hidden', padding: 22 },
  summaryLabel: { color: colors.purpleLight, fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  summaryNumber: { color: colors.white, fontSize: 48, fontWeight: '800', marginTop: 7 },
  summaryMeta: { color: '#B8BCD3', fontSize: 12 },
  mapIcon: { bottom: -8, opacity: 0.45, position: 'absolute', right: 12 },
  metrics: { flexDirection: 'row', gap: 11, marginTop: 12 },
  metricCard: { backgroundColor: colors.white, borderRadius: 17, flex: 1, padding: 14 },
  metricNumber: { color: colors.ink, fontSize: 24, fontWeight: '800', marginTop: 9 },
  metricLabel: { color: colors.muted, fontSize: 10, marginTop: 3 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, marginTop: 23 },
  sectionTitle: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  demoLabel: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  assignmentCard: { backgroundColor: colors.white, borderRadius: 17, marginBottom: 10, padding: 14 },
  assignmentHeader: { alignItems: 'center', flexDirection: 'row', gap: 9 },
  assignmentIcon: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 12, height: 41, justifyContent: 'center', width: 41 },
  assignmentCopy: { flex: 1 },
  recipient: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  trackingId: { color: colors.muted, fontSize: 10, marginTop: 3 },
  assignmentStatus: { color: colors.purple, fontSize: 8, fontWeight: '800' },
  deliveredStatus: { color: colors.success },
  address: { color: colors.ink, fontSize: 11, fontWeight: '700', marginTop: 12 },
  preferenceRow: { alignItems: 'center', flexDirection: 'row', gap: 7, marginTop: 8 },
  assignmentMeta: { color: colors.muted, flex: 1, fontSize: 10 },
  detailLink: { alignSelf: 'flex-start', flexDirection: 'row', gap: 5, marginTop: 11, paddingVertical: 4 },
  detailLinkText: { color: colors.purple, fontSize: 10, fontWeight: '800' },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 9 },
  declineButton: { alignItems: 'center', backgroundColor: '#FFF0F1', borderRadius: 11, flex: 1, justifyContent: 'center', minHeight: 41 },
  declineText: { color: '#C94B5C', fontSize: 11, fontWeight: '800' },
  acceptButton: { alignItems: 'center', backgroundColor: colors.purple, borderRadius: 11, flex: 1, justifyContent: 'center', marginTop: 9, minHeight: 41 },
  acceptText: { color: colors.white, fontSize: 11, fontWeight: '800' },
  error: { color: '#C94B5C', fontSize: 11, marginTop: 4 },
  disclaimer: { color: colors.muted, fontSize: 10, lineHeight: 15, marginTop: 6, textAlign: 'center' },
  navBar: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 20, bottom: 13, flexDirection: 'row', justifyContent: 'space-around', left: 22, paddingVertical: 9, position: 'absolute', right: 22 },
  navItem: { alignItems: 'center', gap: 3, minWidth: 65, padding: 3 },
  navLabel: { color: colors.muted, fontSize: 9, fontWeight: '600' },
  navLabelActive: { color: colors.purple, fontSize: 9, fontWeight: '800' },
});
