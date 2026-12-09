import { apiRequest } from './apiClient';

export type Profile = {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: 'CUSTOMER' | 'DELIVERY_AGENT' | 'ADMIN';
};

export type Address = {
  id: string;
  label: string;
  addressLine: string;
  city: string;
  postalCode: string;
  defaultAddress: boolean;
};

export async function getProfile(): Promise<Profile> {
  return apiRequest<Profile>('/api/profile', { authenticated: true });
}

export async function updateProfile(input: {
  fullName: string;
  phone?: string;
}): Promise<Profile> {
  return apiRequest<Profile>('/api/profile', {
    method: 'PATCH',
    authenticated: true,
    body: input,
  });
}

export async function getAddresses(): Promise<Address[]> {
  return apiRequest<Address[]>('/api/addresses', { authenticated: true });
}

export async function createAddress(input: Omit<Address, 'id'>): Promise<Address> {
  return apiRequest<Address>('/api/addresses', {
    method: 'POST',
    authenticated: true,
    body: input,
  });
}

export async function updateAddress(
  addressId: string,
  input: Omit<Address, 'id'>,
): Promise<Address> {
  return apiRequest<Address>(`/api/addresses/${encodeURIComponent(addressId)}`, {
    method: 'PUT',
    authenticated: true,
    body: input,
  });
}

export async function deleteAddress(addressId: string): Promise<void> {
  await apiRequest<undefined>(`/api/addresses/${encodeURIComponent(addressId)}`, {
    method: 'DELETE',
    authenticated: true,
  });
}
