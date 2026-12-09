import { apiRequest } from './apiClient';
import type { ParcelStatus } from '../constants/mockData';

export type ApiParcelStatus =
  | 'ORDER_CONFIRMED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'REACHED_DESTINATION_HUB'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED';

export type ParcelTimelineEvent = {
  status: ApiParcelStatus;
  detail: string;
  location: string | null;
  occurredAt: string;
};

export type Parcel = {
  id: string;
  trackingId: string;
  courierName: string;
  description: string | null;
  status: ApiParcelStatus;
  trackingSource: 'MANUAL';
  pickupLocation: string | null;
  currentLocation: string | null;
  expectedDelivery: string | null;
  timeline: ParcelTimelineEvent[];
};

export type ManagedParcel = {
  id: string;
  courier: string;
  eta: string;
  status: ParcelStatus;
  icon: 'truck-delivery-outline' | 'package-variant-closed' | 'check-circle-outline' | 'close-circle-outline';
  color: string;
  description: string;
  pickupLocation: string;
  currentLocation: string;
  checkpoints: {
    status: Exclude<ParcelStatus, 'Cancelled'>;
    detail: string;
    location: string;
    time: string;
    completed: boolean;
  }[];
};

export type AddParcelInput = {
  trackingId: string;
  courierName: string;
  description?: string;
};

export async function getParcels(): Promise<Parcel[]> {
  return apiRequest<Parcel[]>('/api/parcels', { authenticated: true });
}

export async function getParcel(parcelId: string): Promise<Parcel> {
  return apiRequest<Parcel>(`/api/parcels/${encodeURIComponent(parcelId)}`, {
    authenticated: true,
  });
}

export async function addParcel(input: AddParcelInput): Promise<Parcel> {
  return apiRequest<Parcel>('/api/parcels', {
    method: 'POST',
    authenticated: true,
    body: {
      trackingId: input.trackingId.trim(),
      courierName: input.courierName.trim(),
      description: input.description?.trim() || null,
    },
  });
}

export async function updateParcel(
  parcelId: string,
  input: { description?: string; courierName?: string },
): Promise<Parcel> {
  return apiRequest<Parcel>(`/api/parcels/${encodeURIComponent(parcelId)}`, {
    method: 'PATCH',
    authenticated: true,
    body: input,
  });
}

export function toManagedParcel(parcel: Parcel): ManagedParcel {
  const status = mapStatus(parcel.status);
  const timeline = [...parcel.timeline].sort(
    (left, right) => new Date(left.occurredAt).getTime() - new Date(right.occurredAt).getTime(),
  );
  const statusIndex = timeline.findIndex((event) => event.status === parcel.status);
  const checkpoints: ManagedParcel['checkpoints'] = timeline.map((event, index) => {
    const eventStatus = mapStatus(event.status);
    const checkpointStatus: Exclude<ParcelStatus, 'Cancelled'> =
      eventStatus === 'Cancelled' ? 'Order confirmed' : eventStatus;
    return {
      status: checkpointStatus,
      detail: event.detail,
      location: event.location ?? 'Location unavailable',
      time: formatEventTime(event.occurredAt),
      completed: statusIndex < 0 ? index === 0 : index <= statusIndex,
    };
  });

  return {
    id: parcel.id,
    courier: parcel.courierName,
    eta: formatEta(parcel.expectedDelivery, status),
    status,
    icon: status === 'Delivered'
      ? 'check-circle-outline'
      : status === 'Cancelled'
        ? 'close-circle-outline'
        : status === 'Out for delivery'
          ? 'truck-delivery-outline'
          : 'package-variant-closed',
    color: status === 'Delivered'
      ? '#45A17A'
      : status === 'Cancelled'
        ? '#A0A3B4'
        : status === 'Out for delivery'
          ? '#F29E4C'
          : '#7B61D1',
    description: parcel.description ?? 'No description',
    pickupLocation: parcel.pickupLocation ?? 'Pickup location pending',
    currentLocation: parcel.currentLocation ?? 'Location pending',
    checkpoints,
  };
}

function mapStatus(status: ApiParcelStatus): ParcelStatus {
  switch (status) {
    case 'PICKED_UP':
      return 'Picked up';
    case 'IN_TRANSIT':
      return 'In transit';
    case 'REACHED_DESTINATION_HUB':
      return 'Reached destination hub';
    case 'OUT_FOR_DELIVERY':
      return 'Out for delivery';
    case 'DELIVERED':
      return 'Delivered';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return 'Order confirmed';
  }
}

function formatEta(expectedDelivery: string | null, status: ParcelStatus): string {
  if (status === 'Delivered') return 'Delivered';
  if (status === 'Cancelled') return 'Cancelled';
  if (!expectedDelivery) return 'Estimated delivery pending';
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(expectedDelivery));
}

function formatEventTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Pending';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
