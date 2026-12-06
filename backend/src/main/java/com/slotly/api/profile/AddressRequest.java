package com.slotly.api.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank @Size(max = 60) String label,
        @NotBlank @Size(max = 240) String addressLine,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 24) String postalCode,
        boolean defaultAddress) {
}
