import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../theme/colors';

export function AgentHomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Ready for the day?</Text>
          <Text style={styles.title}>Your route</Text>
        </View>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>DA</Text>
        </View>
      </View>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>TODAY’S DELIVERIES</Text>
        <Text style={styles.summaryNumber}>0</Text>
        <Text style={styles.summaryMeta}>No assigned deliveries yet</Text>
        <MaterialCommunityIcons color={colors.purpleLight} name="map-marker-path" size={92} style={styles.mapIcon} />
      </View>
      <View style={styles.quickRow}>
        <View style={styles.quickCard}>
          <MaterialCommunityIcons color={colors.purple} name="clock-outline" size={24} />
          <Text style={styles.quickNumber}>0</Text>
          <Text style={styles.quickLabel}>Pending requests</Text>
        </View>
        <View style={styles.quickCard}>
          <MaterialCommunityIcons color={colors.success} name="check-circle-outline" size={24} />
          <Text style={styles.quickNumber}>0</Text>
          <Text style={styles.quickLabel}>Completed today</Text>
        </View>
      </View>
      <View style={styles.navBar}>
        <MaterialCommunityIcons color={colors.purple} name="view-dashboard" size={24} />
        <MaterialCommunityIcons color={colors.muted} name="calendar-month-outline" size={24} />
        <MaterialCommunityIcons color={colors.muted} name="account-outline" size={24} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 24 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingTop: 24 },
  greeting: { color: colors.muted, fontSize: 14 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 4 },
  avatar: { alignItems: 'center', backgroundColor: colors.navy, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  avatarText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  summaryCard: { backgroundColor: colors.navy, borderRadius: 24, marginTop: 34, overflow: 'hidden', padding: 24 },
  summaryLabel: { color: colors.purpleLight, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  summaryNumber: { color: colors.white, fontSize: 52, fontWeight: '800', marginTop: 8 },
  summaryMeta: { color: '#B8BCD3', fontSize: 14 },
  mapIcon: { bottom: -8, opacity: 0.45, position: 'absolute', right: 14 },
  quickRow: { flexDirection: 'row', gap: 12, marginTop: 14 },
  quickCard: { backgroundColor: colors.white, borderRadius: 18, flex: 1, padding: 16 },
  quickNumber: { color: colors.ink, fontSize: 25, fontWeight: '800', marginTop: 12 },
  quickLabel: { color: colors.muted, fontSize: 12, marginTop: 3 },
  navBar: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 22, bottom: 18, flexDirection: 'row', justifyContent: 'space-around', left: 24, padding: 17, position: 'absolute', right: 24 },
});
