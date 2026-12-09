package com.slotly.api.parcel;

import jakarta.validation.constraints.Size;

public record ParcelUpdateRequest(
        @Size(max = 240) String description,
        @Size(max = 120) String courierName) {
}
