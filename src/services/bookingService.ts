import { apiRequest } from './apiClient';

export type Slot = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  bookedCount: number;
  availableCapacity: number;
};

export type Booking = {
  id: string;
  parcelId: string;
  status: 'ACTIVE' | 'CANCELLED' | 'RESCHEDULED';
  slot: Slot;
  createdAt: string;
  updatedAt: string;
};

export async function getAvailableSlots(from?: string, to?: string): Promise<Slot[]> {
  const params = new URLSearchParams();
  if (from) params.set('from', from);
  if (to) params.set('to', to);
  const query = params.size ? `?${params.toString()}` : '';
  return apiRequest<Slot[]>(`/api/slots${query}`, { authenticated: true });
}

export async function getBookings(): Promise<Booking[]> {
  return apiRequest<Booking[]>('/api/bookings', { authenticated: true });
}

export async function getBooking(bookingId: string): Promise<Booking> {
  const bookings = await getBookings();
  const booking = bookings.find((item) => item.id === bookingId);
  if (!booking) {
    throw new Error('Booking details are unavailable.');
  }
  return booking;
}

export async function createBooking(parcelId: string, slotId: string): Promise<Booking> {
  return apiRequest<Booking>('/api/bookings', {
    method: 'POST',
    authenticated: true,
    body: { parcelId, slotId },
  });
}

export async function rescheduleBooking(bookingId: string, slotId: string): Promise<Booking> {
  return apiRequest<Booking>(`/api/bookings/${encodeURIComponent(bookingId)}`, {
    method: 'PUT',
    authenticated: true,
    body: { slotId },
  });
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  return apiRequest<Booking>(`/api/bookings/${encodeURIComponent(bookingId)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
