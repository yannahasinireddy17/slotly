export type SlotlyNotification = {
  id: string;
  title: string;
  message: string;
  time: string;
  kind: 'parcel' | 'booking' | 'delivery';
  trackingId?: string;
  read: boolean;
};

const notifications: SlotlyNotification[] = [
  {
    id: 'notice-1',
    title: 'Parcel reached your local hub',
    message: 'SLY-7712-448 is at the destination hub and moving toward delivery.',
    time: 'Today, 9:15 AM',
    kind: 'parcel',
    trackingId: 'SLY-7712-448',
    read: false,
  },
  {
    id: 'notice-2',
    title: 'Delivery slot available',
    message: 'Choose a convenient delivery window for SLY-3905-216.',
    time: 'Yesterday, 4:30 PM',
    kind: 'booking',
    trackingId: 'SLY-3905-216',
    read: false,
  },
  {
    id: 'notice-3',
    title: 'Delivery completed',
    message: 'Your parcel SLY-6291-882 was delivered.',
    time: 'Oct 28, 11:42 AM',
    kind: 'delivery',
    trackingId: 'SLY-6291-882',
    read: true,
  },
];

export function getNotifications(): SlotlyNotification[] {
  return notifications.map((notification) => ({ ...notification }));
}

export function getUnreadNotificationCount() {
  return notifications.filter((notification) => !notification.read).length;
}

export function markNotificationRead(notificationId: string) {
  const notification = notifications.find((item) => item.id === notificationId);
  if (!notification) {
    return false;
  }
  notification.read = true;
  return true;
}

export function markAllNotificationsRead() {
  notifications.forEach((notification) => {
    notification.read = true;
  });
}
