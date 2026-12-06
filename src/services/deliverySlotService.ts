export type DeliverySlot = {
  id: string;
  label: string;
  available: boolean;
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

const slotDefinitions = [
  { id: 'morning', label: '9 AM – 12 PM' },
  { id: 'afternoon', label: '12 PM – 3 PM' },
  { id: 'late-afternoon', label: '3 PM – 6 PM' },
  { id: 'evening', label: '6 PM – 9 PM' },
] as const;

const slotCapacity = 4;
const activeBookingsByParcel = new Map<string, DeliveryBooking>();
const bookingsById = new Map<string, DeliveryBooking>();
let bookingSequence = 1;

export function isValidDeliveryDate(dateKey: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date >= today
  );
}

export function getAvailableDeliverySlots(dateKey: string): DeliverySlot[] {
  const validDate = isValidDeliveryDate(dateKey);
  const dayOfWeek = validDate ? new Date(`${dateKey}T12:00:00`).getDay() : -1;
  const unavailableIndex = (dayOfWeek + 1) % slotDefinitions.length;
  const bookedCounts = new Map<string, number>();

  for (const booking of activeBookingsByParcel.values()) {
    if (booking.dateKey === dateKey) {
      bookedCounts.set(booking.slotId, (bookedCounts.get(booking.slotId) ?? 0) + 1);
    }
  }

  return slotDefinitions.map((slot, index) => ({
    ...slot,
    available:
      validDate &&
      index !== unavailableIndex &&
      (bookedCounts.get(slot.id) ?? 0) < slotCapacity,
  }));
}

export function getActiveBooking(parcelId: string) {
  return activeBookingsByParcel.get(parcelId);
}

export function getBookingById(bookingId: string) {
  return bookingsById.get(bookingId);
}

export function getDeliverySlotLabel(slotId: string) {
  return slotDefinitions.find((slot) => slot.id === slotId)?.label;
}

export function bookDeliverySlot(
  parcelId: string,
  dateKey: string,
  slotId: string,
): BookingResult {
  if (!parcelId.trim()) {
    return { success: false, message: 'Select a parcel before booking a delivery slot.' };
  }

  if (!isValidDeliveryDate(dateKey)) {
    return { success: false, message: 'Select a valid delivery date.' };
  }

  if (activeBookingsByParcel.has(parcelId)) {
    return { success: false, message: 'This parcel already has an active delivery slot.' };
  }

  const slot = getAvailableDeliverySlots(dateKey).find((candidate) => candidate.id === slotId);
  if (!slot?.available) {
    return { success: false, message: 'That delivery slot is no longer available. Choose another slot.' };
  }

  const booking: DeliveryBooking = {
    id: `SLY-BKG-${Date.now()}-${bookingSequence++}`,
    parcelId,
    dateKey,
    slotId,
  };
  activeBookingsByParcel.set(parcelId, booking);
  bookingsById.set(booking.id, booking);

  return { success: true, booking };
}
