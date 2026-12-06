import { colors } from '../theme/colors';

export type ParcelStatus =
  | 'Order confirmed'
  | 'Picked up'
  | 'In transit'
  | 'Reached destination hub'
  | 'Out for delivery'
  | 'Delivered'
  | 'Cancelled';

export type Parcel = {
  id: string;
  courier: string;
  eta: string;
  status: ParcelStatus;
  icon: 'package-variant-closed' | 'truck-delivery-outline' | 'check-circle-outline' | 'close-circle-outline';
  color: string;
};

export const upcomingParcels: Parcel[] = [
  {
    id: 'SLY-2849-103',
    courier: 'SwiftShip Logistics',
    eta: 'Tomorrow, 10:00 AM - 12:00 PM',
    status: 'Out for delivery',
    icon: 'truck-delivery-outline',
    color: '#F29E4C',
  },
  {
    id: 'SLY-7712-448',
    courier: 'ParcelPro Express',
    eta: 'Friday, 2:00 PM - 4:00 PM',
    status: 'In transit',
    icon: 'package-variant-closed',
    color: colors.purple,
  },
];

export const recentParcels: Parcel[] = [
  {
    id: 'SLY-6291-882',
    courier: 'SwiftShip Logistics',
    eta: 'Delivered on 28 Oct',
    status: 'Delivered',
    icon: 'check-circle-outline',
    color: colors.success,
  },
];

export const parcelsAwaitingSlot: Parcel[] = [
  {
    id: 'SLY-3905-216',
    courier: 'ParcelPro Express',
    eta: 'Choose your preferred delivery time',
    status: 'In transit',
    icon: 'package-variant-closed',
    color: colors.purple,
  },
];
