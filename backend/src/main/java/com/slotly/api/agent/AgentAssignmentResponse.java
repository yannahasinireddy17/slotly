package com.slotly.api.agent;

import java.time.Instant;
import java.util.UUID;

import com.slotly.api.domain.AssignmentStatus;
import com.slotly.api.domain.ParcelStatus;

public record AgentAssignmentResponse(
        UUID id,
        UUID parcelId,
        String trackingId,
        ParcelStatus parcelStatus,
        AssignmentStatus assignmentStatus,
        UUID bookingId,
        Instant createdAt) {
}
