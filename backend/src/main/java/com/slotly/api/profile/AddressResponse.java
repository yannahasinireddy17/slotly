package com.slotly.api.profile;

import java.util.UUID;

import com.slotly.api.domain.DeliveryAddressEntity;

public record AddressResponse(
        UUID id,
        String label,
        String addressLine,
        String city,
        String postalCode,
        boolean defaultAddress) {

    public static AddressResponse from(DeliveryAddressEntity address) {
        return new AddressResponse(
                address.getId(),
                address.getLabel(),
                address.getAddressLine(),
                address.getCity(),
                address.getPostalCode(),
                address.isDefaultAddress());
    }
}
