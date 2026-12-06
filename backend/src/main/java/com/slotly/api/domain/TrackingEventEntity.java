package com.slotly.api.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tracking_events")
public class TrackingEventEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "parcel_id", nullable = false)
    private UUID parcelId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private ParcelStatus status;

    @Column(nullable = false, length = 240)
    private String detail;

    @Column(length = 240)
    private String location;

    @Column(name = "occurred_at", nullable = false)
    private Instant occurredAt;

    protected TrackingEventEntity() {
    }

    public TrackingEventEntity(UUID parcelId, ParcelStatus status, String detail, String location) {
        this.parcelId = parcelId;
        this.status = status;
        this.detail = detail;
        this.location = location;
        this.occurredAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getParcelId() {
        return parcelId;
    }

    public ParcelStatus getStatus() {
        return status;
    }

    public String getDetail() {
        return detail;
    }

    public String getLocation() {
        return location;
    }

    public Instant getOccurredAt() {
        return occurredAt;
    }
}
