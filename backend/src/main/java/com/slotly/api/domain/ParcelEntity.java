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
@Table(name = "parcels")
public class ParcelEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "owner_id", nullable = false)
    private UUID ownerId;

    @Column(name = "courier_partner_id", nullable = false)
    private UUID courierPartnerId;

    @Column(name = "tracking_id", nullable = false, length = 80)
    private String trackingId;

    @Column(length = 240)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private ParcelStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "tracking_source", nullable = false, length = 24)
    private TrackingSource trackingSource;

    @Column(name = "pickup_location", length = 240)
    private String pickupLocation;

    @Column(name = "current_location", length = 240)
    private String currentLocation;

    @Column(name = "expected_delivery")
    private Instant expectedDelivery;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected ParcelEntity() {
    }

    public ParcelEntity(
            UUID ownerId,
            UUID courierPartnerId,
            String trackingId,
            String description,
            String pickupLocation,
            String currentLocation) {
        this.ownerId = ownerId;
        this.courierPartnerId = courierPartnerId;
        this.trackingId = trackingId;
        this.description = description;
        this.pickupLocation = pickupLocation;
        this.currentLocation = currentLocation;
        this.status = ParcelStatus.ORDER_CONFIRMED;
        this.trackingSource = TrackingSource.MANUAL;
    }

    @jakarta.persistence.PrePersist
    void onCreate() {
        createdAt = Instant.now();
        trackingId = trackingId.trim().toUpperCase();
    }

    public UUID getId() {
        return id;
    }

    public UUID getOwnerId() {
        return ownerId;
    }

    public UUID getCourierPartnerId() {
        return courierPartnerId;
    }

    public String getTrackingId() {
        return trackingId;
    }

    public String getDescription() {
        return description;
    }

    public ParcelStatus getStatus() {
        return status;
    }

    public TrackingSource getTrackingSource() {
        return trackingSource;
    }

    public String getPickupLocation() {
        return pickupLocation;
    }

    public String getCurrentLocation() {
        return currentLocation;
    }

    public Instant getExpectedDelivery() {
        return expectedDelivery;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void updateStatus(ParcelStatus status, String location) {
        this.status = status;
        this.currentLocation = location;
    }

    public void updateDescription(String description) {
        this.description = description;
    }

    public void updateCourierPartner(UUID courierPartnerId) {
        this.courierPartnerId = courierPartnerId;
    }
}
