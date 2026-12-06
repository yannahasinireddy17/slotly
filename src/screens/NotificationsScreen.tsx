import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  getNotifications,
  getUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type SlotlyNotification,
} from '../services/mockNotificationService';
import { colors } from '../theme/colors';

const notificationIcons = {
  parcel: 'package-variant-closed',
  booking: 'calendar-clock-outline',
  delivery: 'check-circle-outline',
} as const;

export function NotificationsScreen() {
  const [notifications, setNotifications] = useState(getNotifications);
  const unreadCount = getUnreadNotificationCount();

  const refreshNotifications = () => setNotifications(getNotifications());

  const openNotification = (notification: SlotlyNotification) => {
    markNotificationRead(notification.id);
    refreshNotifications();
    if (notification.trackingId) {
      router.push({
        pathname: '/parcel/[trackingId]',
        params: { trackingId: notification.trackingId },
      });
    }
  };

  const markAllRead = () => {
    markAllNotificationsRead();
    refreshNotifications();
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
          <Text style={styles.title}>Notifications</Text>
          <Text style={styles.subtitle}>
            {unreadCount ? `${unreadCount} unread updates` : 'You’re all caught up'}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={!unreadCount}
          onPress={markAllRead}
          style={styles.markAllButton}
        >
          <Text style={[styles.markAllText, !unreadCount && styles.disabledMarkAll]}>
            Mark all read
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {notifications.map((notification) => (
          <Pressable
            accessibilityRole="button"
            key={notification.id}
            onPress={() => openNotification(notification)}
            style={({ pressed }) => [
              styles.notificationCard,
              !notification.read && styles.unreadCard,
              pressed && styles.pressed,
            ]}
          >
            <View style={styles.iconBox}>
              <MaterialCommunityIcons
                color={colors.purple}
                name={notificationIcons[notification.kind]}
                size={21}
              />
            </View>
            <View style={styles.notificationCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                {!notification.read ? <View style={styles.unreadDot} /> : null}
              </View>
              <Text style={styles.message}>{notification.message}</Text>
              <Text style={styles.time}>{notification.time}</Text>
            </View>
          </Pressable>
        ))}
        <View style={styles.demoNote}>
          <MaterialCommunityIcons color={colors.muted} name="bell-outline" size={18} />
          <Text style={styles.demoNoteText}>
            These are sample notifications. Push notifications and Firebase Cloud Messaging
            are not configured.
          </Text>
        </View>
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
  headerCopy: { flex: 1, marginLeft: 12 },
  title: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 10, marginTop: 3 },
  markAllButton: { paddingVertical: 8, paddingLeft: 6 },
  markAllText: { color: colors.purple, fontSize: 10, fontWeight: '800' },
  disabledMarkAll: { color: colors.muted },
  list: { paddingBottom: 25, paddingTop: 18 },
  notificationCard: { alignItems: 'flex-start', backgroundColor: colors.white, borderRadius: 17, flexDirection: 'row', gap: 12, marginBottom: 10, padding: 14 },
  unreadCard: { borderColor: '#DED7FF', borderWidth: 1 },
  iconBox: { alignItems: 'center', backgroundColor: colors.lavender, borderRadius: 13, height: 43, justifyContent: 'center', width: 43 },
  notificationCopy: { flex: 1 },
  titleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  notificationTitle: { color: colors.ink, flex: 1, fontSize: 12, fontWeight: '800' },
  unreadDot: { backgroundColor: colors.purple, borderRadius: 4, height: 8, marginLeft: 7, width: 8 },
  message: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
  time: { color: colors.muted, fontSize: 9, marginTop: 7 },
  pressed: { opacity: 0.8 },
  demoNote: { alignItems: 'flex-start', flexDirection: 'row', gap: 8, marginTop: 8, paddingHorizontal: 5 },
  demoNoteText: { color: colors.muted, flex: 1, fontSize: 10, lineHeight: 15 },
});
