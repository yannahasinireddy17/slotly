import {
  cancelBooking,
  createBooking,
  getAvailableSlots,
  getBooking,
  getBookings,
  rescheduleBooking,
  type Booking,
  type Slot,
} from './bookingService';

export type DeliverySlot = {
  id: string;
  label: string;
  available: boolean;
  capacity: number;
  bookedCount: number;
};

export type DeliveryBooking = {
  id: string;
  parcelId: string;
  dateKey: string;
  slotId: string;
};

type BookingResult =
  | { success: true; booking: DeliveryBooking }
  | { success: false; message: string };

export async function getAvailableDeliverySlots(dateKey: string): Promise<DeliverySlot[]> {
  const slots = await getAvailableSlots(dateKey, dateKey);
  return slots.map((slot) => ({
    id: slot.id,
    label: formatSlotLabel(slot),
    available: slot.availableCapacity > 0,
    capacity: slot.capacity,
    bookedCount: slot.bookedCount,
  }));
}

export async function bookDeliverySlot(
  parcelId: string,
  _dateKey: string,
  slotId: string,
): Promise<BookingResult> {
  try {
    const booking = await createBooking(parcelId, slotId);
    return { success: true, booking: toDeliveryBooking(booking) };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : 'The delivery slot could not be booked.',
    };
  }
}

export async function getActiveBooking(parcelId: string): Promise<DeliveryBooking | undefined> {
  const bookings = await getBookings();
  const active = bookings.find((booking) =>
    booking.parcelId === parcelId && booking.status === 'ACTIVE');
  return active ? toDeliveryBooking(active) : undefined;
}

export async function getBookingById(bookingId: string): Promise<DeliveryBooking | undefined> {
  try {
    return toDeliveryBooking(await getBooking(bookingId));
  } catch {
    return undefined;
  }
}

export function getDeliverySlotLabel(slotId: string): string | undefined {
  return slotId ? 'Selected delivery window' : undefined;
}

export async function rescheduleDeliveryBooking(
  bookingId: string,
  slotId: string,
): Promise<DeliveryBooking> {
  return toDeliveryBooking(await rescheduleBooking(bookingId, slotId));
}

export async function cancelDeliveryBooking(bookingId: string): Promise<DeliveryBooking> {
  return toDeliveryBooking(await cancelBooking(bookingId));
}

function formatSlotLabel(slot: Slot): string {
  return `${formatTime(slot.startTime)} - ${formatTime(slot.endTime)}`;
}

function formatTime(value: string): string {
  const [hours, minutes] = value.split(':').map(Number);
  const date = new Date(2000, 0, 1, hours, minutes);
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function toDeliveryBooking(booking: Booking): DeliveryBooking {
  return {
    id: booking.id,
    parcelId: booking.parcelId,
    dateKey: booking.slot.date,
    slotId: booking.slot.id,
  };
}
