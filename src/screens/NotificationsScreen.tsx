import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiError } from '../services/apiClient';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  type SlotlyNotification,
} from '../services/notificationService';
import { colors } from '../theme/colors';

const notificationIcons = {
  PARCEL: 'package-variant-closed',
  BOOKING_CONFIRMED: 'calendar-clock-outline',
  BOOKING_RESCHEDULED: 'calendar-clock-outline',
  BOOKING_CANCELLED: 'calendar-remove',
  DELIVERY: 'check-circle-outline',
} as const;

export function NotificationsScreen() {
  const [notifications, setNotifications] = useState<SlotlyNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const unreadCount = notifications.filter((item) => !item.read).length;

  const refreshNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setNotifications(await getNotifications());
    } catch (loadError) {
      setError(loadError instanceof ApiError
        ? loadError.message
        : 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refreshNotifications();
    }, [refreshNotifications]),
  );

  const openNotification = async (notification: SlotlyNotification) => {
    try {
      await markNotificationRead(notification.id);
      await refreshNotifications();
    } catch (markError) {
      setError(markError instanceof ApiError
        ? markError.message
        : 'Unable to mark the notification as read.');
    }
  };

  const markAllRead = async () => {
    try {
      await markAllNotificationsRead();
      await refreshNotifications();
    } catch (markError) {
      setError(markError instanceof ApiError
        ? markError.message
        : 'Unable to mark notifications as read.');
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
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Loading notifications...</Text>
          </View>
        ) : error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Unable to load notifications</Text>
            <Text style={styles.emptyDescription}>{error}</Text>
          </View>
        ) : notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>You&apos;re all caught up</Text>
            <Text style={styles.emptyDescription}>New parcel and booking updates will appear here.</Text>
          </View>
        ) : notifications.map((notification) => (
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
                name={
                  notification.kind in notificationIcons
                    ? notificationIcons[notification.kind as keyof typeof notificationIcons]
                    : 'bell-outline'
                }
                size={21}
              />
            </View>
            <View style={styles.notificationCopy}>
              <View style={styles.titleRow}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                {!notification.read ? <View style={styles.unreadDot} /> : null}
              </View>
              <Text style={styles.message}>{notification.message}</Text>
              <Text style={styles.time}>
                {new Intl.DateTimeFormat('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                }).format(new Date(notification.createdAt))}
              </Text>
            </View>
          </Pressable>
        ))}
        <View style={styles.demoNote}>
          <MaterialCommunityIcons color={colors.muted} name="bell-outline" size={18} />
          <Text style={styles.demoNoteText}>
            These notifications are stored for your account. Push notifications and Firebase
            Cloud Messaging are not configured.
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
  emptyState: { alignItems: 'center', paddingHorizontal: 20, paddingVertical: 55 },
  emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  emptyDescription: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 7, textAlign: 'center' },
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
