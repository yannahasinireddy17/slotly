package com.slotly.api.agent;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;

public record AssignmentCreateRequest(
        @NotNull UUID parcelId,
        @NotNull UUID agentUserId,
        UUID bookingId) {
}
