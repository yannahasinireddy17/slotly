import { apiRequest } from './apiClient';

export type SlotlyNotification = {
  id: string;
  kind: 'PARCEL' | 'BOOKING_CONFIRMED' | 'BOOKING_RESCHEDULED' | 'BOOKING_CANCELLED' | 'DELIVERY' | string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
};

export async function getNotifications(): Promise<SlotlyNotification[]> {
  return apiRequest<SlotlyNotification[]>('/api/notifications', { authenticated: true });
}

export async function markNotificationRead(notificationId: string): Promise<SlotlyNotification> {
  return apiRequest<SlotlyNotification>(
    `/api/notifications/${encodeURIComponent(notificationId)}/read`,
    { method: 'PATCH', authenticated: true },
  );
}

export async function markAllNotificationsRead(): Promise<SlotlyNotification[]> {
  return apiRequest<SlotlyNotification[]>('/api/notifications/read-all', {
    method: 'PATCH',
    authenticated: true,
  });
}
