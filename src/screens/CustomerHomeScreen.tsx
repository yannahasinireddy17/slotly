import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ParcelCard } from '../components/ParcelCard';
import { upcomingParcels, recentParcels } from '../constants/mockData';
import { getUnreadNotificationCount } from '../services/mockNotificationService';
import { colors } from '../theme/colors';

type Tab = 'home' | 'history' | 'profile';

export function CustomerHomeScreen() {
  const [activeTab, setActiveTab] = useState<Tab>('home');

  const selectTab = (tab: Tab) => {
    if (tab === 'history') {
      router.push('/my-deliveries');
      return;
    }
    if (tab === 'profile') {
      router.push('/profile');
      return;
    }
    setActiveTab(tab);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good morning, Jordan</Text>
          <Text style={styles.title}>
            {activeTab === 'history' ? 'Delivery history' : activeTab === 'profile' ? 'Your profile' : 'Your deliveries'}
          </Text>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            accessibilityLabel="Notifications"
            accessibilityRole="button"
            onPress={() => router.push('/notifications')}
            style={styles.notificationButton}
          >
            <MaterialCommunityIcons color={colors.ink} name="bell-outline" size={21} />
            {getUnreadNotificationCount() ? <View style={styles.notificationBadge} /> : null}
          </Pressable>
          <Pressable
            accessibilityLabel="Your profile"
            accessibilityRole="button"
            onPress={() => router.push('/profile')}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>JD</Text>
          </Pressable>
        </View>
      </View>

      {activeTab === 'home' ? (
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            <View style={styles.heroCopy}>
              <Text style={styles.heroEyebrow}>YOUR DELIVERY CONTROL CENTER</Text>
              <Text style={styles.heroTitle}>Never miss a delivery again.</Text>
              <Text style={styles.heroDescription}>Choose a time that works for you.</Text>
            </View>
            <MaterialCommunityIcons color={colors.purpleLight} name="calendar-clock-outline" size={82} style={styles.heroIcon} />
          </View>

          <Pressable onPress={() => router.push('/delivery-slot-booking')} style={({ pressed }) => [styles.bookButton, pressed && styles.pressed]}>
            <View style={styles.bookIcon}>
              <MaterialCommunityIcons color={colors.purple} name="calendar-plus" size={22} />
            </View>
            <View style={styles.bookCopy}>
              <Text style={styles.bookTitle}>Book a delivery slot</Text>
              <Text style={styles.bookDescription}>Choose a date and time for your parcel</Text>
            </View>
            <MaterialCommunityIcons color={colors.purple} name="arrow-right" size={20} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/parcel-management')}
            style={({ pressed }) => [styles.addParcelButton, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons color={colors.purple} name="plus-circle-outline" size={20} />
            <Text style={styles.addParcelText}>Add a parcel</Text>
          </Pressable>

          <SectionHeader
            action="See all"
            onPress={() => router.push('/my-deliveries')}
            title="Upcoming deliveries"
          />
          {upcomingParcels.map((parcel) => (
            <Pressable
              accessibilityLabel={`Track parcel ${parcel.id}`}
              accessibilityRole="button"
              key={parcel.id}
              onPress={() => router.push({ pathname: '/parcel/[trackingId]', params: { trackingId: parcel.id } })}
            >
              <ParcelCard parcel={parcel} />
            </Pressable>
          ))}

          <SectionHeader
            action="View history"
            onPress={() => router.push('/my-deliveries')}
            title="Recent deliveries"
          />
          {recentParcels.map((parcel) => (
            <Pressable
              accessibilityLabel={`Track parcel ${parcel.id}`}
              accessibilityRole="button"
              key={parcel.id}
              onPress={() => router.push({ pathname: '/parcel/[trackingId]', params: { trackingId: parcel.id } })}
            >
              <ParcelCard parcel={parcel} />
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.placeholder}>
          <View style={styles.placeholderIcon}>
            <MaterialCommunityIcons color={colors.purple} name={activeTab === 'history' ? 'history' : 'account-outline'} size={32} />
          </View>
          <Text style={styles.placeholderTitle}>{activeTab === 'history' ? 'Your delivery history' : 'Your Slotly profile'}</Text>
          <Text style={styles.placeholderText}>This section is ready for the next customer module.</Text>
        </View>
      )}

      <View style={styles.navBar}>
        <NavItem active={activeTab === 'home'} icon="view-dashboard" label="Home" onPress={() => selectTab('home')} />
        <NavItem active={activeTab === 'history'} icon="history" label="History" onPress={() => selectTab('history')} />
        <NavItem active={activeTab === 'profile'} icon="account-outline" label="Profile" onPress={() => selectTab('profile')} />
      </View>
    </SafeAreaView>
  );
}

function SectionHeader({
  action,
  onPress,
  title,
}: {
  action: string;
  onPress: () => void;
  title: string;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text style={styles.seeAll}>{action}</Text>
      </Pressable>
    </View>
  );
}

function NavItem({ active, icon, label, onPress }: { active: boolean; icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.navItem}>
      <MaterialCommunityIcons color={active ? colors.purple : colors.muted} name={icon} size={22} />
      <Text style={[styles.navLabel, active && styles.activeNavLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.background, flex: 1, paddingHorizontal: 20 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingTop: 18 },
  headerActions: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  notificationButton: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 20, height: 40, justifyContent: 'center', position: 'relative', width: 40 },
  notificationBadge: { backgroundColor: '#E45B69', borderColor: colors.white, borderRadius: 5, borderWidth: 1.5, height: 10, position: 'absolute', right: 8, top: 7, width: 10 },
  greeting: { color: colors.muted, fontSize: 13 },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 4 },
  avatar: { alignItems: 'center', backgroundColor: colors.navy, borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  avatarText: { color: colors.white, fontSize: 13, fontWeight: '700' },
  scrollContent: { paddingBottom: 105 },
  heroCard: { backgroundColor: colors.navy, borderRadius: 24, marginTop: 26, minHeight: 165, overflow: 'hidden', padding: 21 },
  heroCopy: { maxWidth: '70%' },
  heroEyebrow: { color: colors.purpleLight, fontSize: 9, fontWeight: '800', letterSpacing: 1.1 },
  heroTitle: { color: colors.white, fontSize: 22, fontWeight: '800', lineHeight: 28, marginTop: 9 },
  heroDescription: { color: '#B8BCD3', fontSize: 13, marginTop: 8 },
  heroIcon: { bottom: -5, opacity: 0.55, position: 'absolute', right: 12 },
  bookButton: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 18, flexDirection: 'row', gap: 12, marginTop: 14, padding: 13 },
  bookIcon: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 13, height: 44, justifyContent: 'center', width: 44 },
  bookCopy: { flex: 1, gap: 3 },
  bookTitle: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  bookDescription: { color: colors.muted, fontSize: 11 },
  addParcelButton: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', gap: 7, marginTop: 16, paddingVertical: 5 },
  addParcelText: { color: colors.purple, fontSize: 12, fontWeight: '800' },
  pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 24 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  seeAll: { color: colors.purple, fontSize: 12, fontWeight: '700' },
  placeholder: { alignItems: 'center', flex: 1, justifyContent: 'center', paddingBottom: 100 },
  placeholderIcon: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 32, height: 64, justifyContent: 'center', width: 64 },
  placeholderTitle: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 18 },
  placeholderText: { color: colors.muted, fontSize: 13, marginTop: 8, textAlign: 'center' },
  navBar: { alignItems: 'center', backgroundColor: colors.white, borderRadius: 22, bottom: 14, flexDirection: 'row', justifyContent: 'space-around', left: 0, paddingHorizontal: 8, paddingVertical: 10, position: 'absolute', right: 0 },
  navItem: { alignItems: 'center', gap: 3, minWidth: 68, paddingVertical: 2 },
  navLabel: { color: colors.muted, fontSize: 10, fontWeight: '600' },
  activeNavLabel: { color: colors.purple, fontWeight: '800' },
});
