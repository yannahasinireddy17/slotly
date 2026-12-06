package com.slotly.api.slot;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

public record RescheduleRequest(@NotNull UUID slotId) {
}
