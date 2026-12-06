package com.slotly.api.parcel;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import com.slotly.api.domain.ParcelStatus;
import com.slotly.api.domain.TrackingSource;

public record ParcelResponse(
        UUID id,
        String trackingId,
        String courierName,
        String description,
        ParcelStatus status,
        TrackingSource trackingSource,
        String pickupLocation,
        String currentLocation,
        Instant expectedDelivery,
        List<TrackingEvent> timeline) {

    public record TrackingEvent(
            ParcelStatus status,
            String detail,
            String location,
            Instant occurredAt) {
    }
}
