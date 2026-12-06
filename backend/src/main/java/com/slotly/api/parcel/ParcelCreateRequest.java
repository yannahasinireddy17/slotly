package com.slotly.api.parcel;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ParcelCreateRequest(
        @NotBlank @Size(max = 80) String trackingId,
        @NotBlank @Size(max = 120) String courierName,
        @Size(max = 240) String description) {
}
