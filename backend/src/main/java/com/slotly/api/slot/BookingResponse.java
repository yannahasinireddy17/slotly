package com.slotly.api.slot;

import java.time.Instant;
import java.util.UUID;

import com.slotly.api.domain.BookingStatus;

public record BookingResponse(
        UUID id,
        UUID parcelId,
        BookingStatus status,
        SlotResponse slot,
        Instant createdAt,
        Instant updatedAt) {
}
