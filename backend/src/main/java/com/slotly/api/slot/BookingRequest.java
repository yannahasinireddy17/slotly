package com.slotly.api.slot;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

public record BookingRequest(
        @NotNull UUID parcelId,
        @NotNull UUID slotId) {
}
