package com.slotly.api.profile;

import java.util.List;
import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.DeliveryAddressEntity;
import com.slotly.api.repository.DeliveryAddressRepository;
import com.slotly.api.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AddressService {

    private final DeliveryAddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(DeliveryAddressRepository addressRepository, UserRepository userRepository) {
        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AddressResponse> list(UUID userId) {
        return addressRepository.findAllByUserIdOrderByDefaultAddressDescLabelAsc(userId).stream()
                .map(AddressResponse::from)
                .toList();
    }

    @Transactional
    public AddressResponse create(UUID userId, AddressRequest request) {
        lockUser(userId);
        boolean shouldBeDefault = request.defaultAddress()
                || !addressRepository.existsByUserIdAndDefaultAddressTrue(userId);
        if (shouldBeDefault) {
            addressRepository.clearDefaultAddress(userId);
        }
        DeliveryAddressEntity address = new DeliveryAddressEntity(
                userId,
                request.label().trim(),
                request.addressLine().trim(),
                request.city().trim(),
                request.postalCode().trim(),
                shouldBeDefault);
        return AddressResponse.from(addressRepository.save(address));
    }

    @Transactional
    public AddressResponse update(UUID userId, UUID id, AddressRequest request) {
        lockUser(userId);
        DeliveryAddressEntity address = addressRepository.findLockedByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery address was not found."));
        boolean makeDefault = request.defaultAddress() || address.isDefaultAddress();
        if (makeDefault) {
            addressRepository.clearDefaultAddress(userId);
        }
        address.update(
                request.label().trim(),
                request.addressLine().trim(),
                request.city().trim(),
                request.postalCode().trim(),
                makeDefault);
        return AddressResponse.from(address);
    }

    @Transactional
    public void delete(UUID userId, UUID id) {
        lockUser(userId);
        DeliveryAddressEntity address = addressRepository.findLockedByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Delivery address was not found."));
        boolean wasDefault = address.isDefaultAddress();
        addressRepository.delete(address);
        if (wasDefault) {
            addressRepository.findAllByUserIdOrderByDefaultAddressDescLabelAsc(userId).stream()
                    .findFirst()
                    .ifPresent(remaining -> remaining.setDefaultAddress(true));
        }
    }

    private void lockUser(UUID userId) {
        userRepository.findLockedById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User profile was not found."));
    }
}
