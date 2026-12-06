export type AccountProfile = {
  fullName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
};

export type NotificationPreference = 'parcelUpdates' | 'deliveryReminders';

const profile: AccountProfile = {
  fullName: 'Jordan Davis',
  email: 'jordan.davis@example.com',
  phone: '+1 (555) 018-2046',
  deliveryAddress: '24 Park Avenue, Downtown',
};

const notificationPreferences: Record<NotificationPreference, boolean> = {
  parcelUpdates: true,
  deliveryReminders: true,
};

export function getAccountProfile(): AccountProfile {
  return { ...profile };
}

export function updateAccountProfile(nextProfile: AccountProfile) {
  if (!nextProfile.fullName.trim()) {
    return { success: false as const, message: 'Enter your name before saving.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextProfile.email.trim())) {
    return { success: false as const, message: 'Enter a valid email address.' };
  }

  Object.assign(profile, {
    fullName: nextProfile.fullName.trim(),
    email: nextProfile.email.trim(),
    phone: nextProfile.phone.trim(),
    deliveryAddress: nextProfile.deliveryAddress.trim(),
  });
  return { success: true as const, profile: getAccountProfile() };
}

export function getNotificationPreferences() {
  return { ...notificationPreferences };
}

export function setNotificationPreference(
  preference: NotificationPreference,
  enabled: boolean,
) {
  notificationPreferences[preference] = enabled;
}
