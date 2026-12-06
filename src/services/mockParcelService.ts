import { colors } from '../theme/colors';
import type { Parcel, ParcelStatus } from '../constants/mockData';

export type TrackingCheckpoint = {
  status: Exclude<ParcelStatus, 'Cancelled'>;
  detail: string;
  location: string;
  time: string;
  completed: boolean;
};

export type ManagedParcel = Parcel & {
  description: string;
  pickupLocation: string;
  currentLocation: string;
  checkpoints: TrackingCheckpoint[];
};

type AddParcelResult =
  | { success: true; parcel: ManagedParcel }
  | { success: false; message: string };

const checkpointDefinitions: {
  status: TrackingCheckpoint['status'];
  detail: string;
  location: string;
}[] = [
  { status: 'Order confirmed', detail: 'Courier received shipment details', location: 'Origin facility' },
  { status: 'Picked up', detail: 'Parcel collected from the sender', location: 'Pickup location' },
  { status: 'In transit', detail: 'Parcel is moving through the courier network', location: 'Regional transit hub' },
  { status: 'Reached destination hub', detail: 'Parcel arrived at the local delivery hub', location: 'Local delivery hub' },
  { status: 'Out for delivery', detail: 'Delivery agent is on the way', location: 'Your neighborhood' },
  { status: 'Delivered', detail: 'Parcel was delivered to the recipient', location: 'Delivery address' },
];

const checkpointTimes = [
  'Oct 25, 9:10 AM',
  'Oct 26, 11:35 AM',
  'Oct 27, 4:20 PM',
  'Oct 28, 7:50 AM',
  'Oct 28, 9:15 AM',
  'Oct 28, 11:42 AM',
];

function createCheckpoints(status: ParcelStatus): TrackingCheckpoint[] {
  const activeIndex = checkpointDefinitions.findIndex((checkpoint) => checkpoint.status === status);

  return checkpointDefinitions.map((checkpoint, index) => {
    const completed = activeIndex >= 0 && index <= activeIndex;
    return {
      ...checkpoint,
      time: completed ? checkpointTimes[index] : 'Pending',
      completed,
    };
  });
}

function createParcel(
  parcel: Omit<ManagedParcel, 'checkpoints'>,
): ManagedParcel {
  return { ...parcel, checkpoints: createCheckpoints(parcel.status) };
}

const savedParcels: ManagedParcel[] = [
  createParcel({
    id: 'SLY-2849-103',
    courier: 'SwiftShip Logistics',
    eta: 'Tomorrow, 10:00 AM - 12:00 PM',
    status: 'Out for delivery',
    icon: 'truck-delivery-outline',
    color: '#F29E4C',
    description: 'Wireless headphones',
    pickupLocation: 'Northside Fulfillment Center',
    currentLocation: 'Downtown delivery route',
  }),
  createParcel({
    id: 'SLY-7712-448',
    courier: 'ParcelPro Express',
    eta: 'Friday, 2:00 PM - 4:00 PM',
    status: 'In transit',
    icon: 'package-variant-closed',
    color: colors.purple,
    description: 'Home essentials',
    pickupLocation: 'West Distribution Center',
    currentLocation: 'Regional transit hub',
  }),
  createParcel({
    id: 'SLY-6291-882',
    courier: 'SwiftShip Logistics',
    eta: 'Delivered on 28 Oct',
    status: 'Delivered',
    icon: 'check-circle-outline',
    color: colors.success,
    description: 'Coffee accessories',
    pickupLocation: 'Northside Fulfillment Center',
    currentLocation: '24 Park Avenue, Downtown',
  }),
  createParcel({
    id: 'SLY-3905-216',
    courier: 'ParcelPro Express',
    eta: 'Choose your preferred delivery time',
    status: 'In transit',
    icon: 'package-variant-closed',
    color: colors.purple,
    description: 'Books and stationery',
    pickupLocation: 'West Distribution Center',
    currentLocation: 'Regional transit hub',
  }),
  createParcel({
    id: 'SLY-6019-220',
    courier: 'SwiftShip Logistics',
    eta: 'Cancelled',
    status: 'Cancelled',
    icon: 'close-circle-outline',
    color: colors.muted,
    description: 'Cancelled sample delivery',
    pickupLocation: 'Northside Fulfillment Center',
    currentLocation: 'Origin facility',
  }),
];

const demoLookupParcels: ManagedParcel[] = [
  createParcel({
    id: 'SLY-9021-776',
    courier: 'SwiftShip Logistics',
    eta: 'Friday, 9:00 AM - 12:00 PM',
    status: 'Reached destination hub',
    icon: 'package-variant-closed',
    color: colors.purple,
    description: 'Demo parcel',
    pickupLocation: 'Southside Fulfillment Center',
    currentLocation: 'Local delivery hub',
  }),
];

const addedParcels: ManagedParcel[] = [];

function cloneParcel(parcel: ManagedParcel): ManagedParcel {
  return {
    ...parcel,
    checkpoints: parcel.checkpoints.map((checkpoint) => ({ ...checkpoint })),
  };
}

export function getParcels(): ManagedParcel[] {
  return [...savedParcels, ...addedParcels].map(cloneParcel);
}

export function getParcelById(trackingId: string): ManagedParcel | undefined {
  const parcel = [...savedParcels, ...addedParcels].find(
    (candidate) => candidate.id === trackingId.trim().toUpperCase(),
  );
  return parcel ? cloneParcel(parcel) : undefined;
}

export function addDemoParcel(
  trackingId: string,
  courierName: string,
  description: string,
): AddParcelResult {
  const normalizedId = trackingId.trim().toUpperCase();
  if (!/^SLY-\d{4}-\d{3}$/.test(normalizedId)) {
    return { success: false, message: 'Enter a tracking ID in the format SLY-0000-000.' };
  }

  if ([...savedParcels, ...addedParcels].some((parcel) => parcel.id === normalizedId)) {
    return { success: false, message: 'This parcel is already in your deliveries.' };
  }

  const demoParcel = demoLookupParcels.find((parcel) => parcel.id === normalizedId);
  if (!demoParcel) {
    return {
      success: false,
      message: 'No demo tracking record was found. Live courier lookup is not configured.',
    };
  }

  const requestedCourier = courierName.trim();
  if (
    requestedCourier &&
    requestedCourier.toLocaleLowerCase() !== demoParcel.courier.toLocaleLowerCase()
  ) {
    return {
      success: false,
      message: `This demo tracking ID belongs to ${demoParcel.courier}.`,
    };
  }

  const parcel = cloneParcel({
    ...demoParcel,
    description: description.trim() || demoParcel.description,
  });
  addedParcels.push(parcel);
  return { success: true, parcel: cloneParcel(parcel) };
}

export function updateDemoParcelStatus(
  trackingId: string,
  status: Parcel['status'],
): boolean {
  const parcel = [...savedParcels, ...addedParcels].find(
    (candidate) => candidate.id === trackingId,
  );
  if (!parcel) {
    return false;
  }

  parcel.status = status;
  parcel.checkpoints = createCheckpoints(status);
  if (status === 'Delivered') {
    parcel.eta = 'Delivered today';
    parcel.icon = 'check-circle-outline';
    parcel.color = colors.success;
  }
  return true;
}
