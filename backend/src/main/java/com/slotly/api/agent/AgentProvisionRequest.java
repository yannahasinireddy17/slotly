package com.slotly.api.agent;

import java.util.UUID;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AgentProvisionRequest(
        @NotNull UUID userId,
        @Size(max = 160) String vehicleDescription) {
}
