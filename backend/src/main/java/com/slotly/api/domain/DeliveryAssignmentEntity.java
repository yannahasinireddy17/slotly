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
@Table(name = "delivery_assignments")
public class DeliveryAssignmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "parcel_id", nullable = false)
    private UUID parcelId;

    @Column(name = "agent_user_id", nullable = false)
    private UUID agentUserId;

    @Column(name = "booking_id")
    private UUID bookingId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private AssignmentStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected DeliveryAssignmentEntity() {
    }

    public DeliveryAssignmentEntity(UUID parcelId, UUID agentUserId, UUID bookingId) {
        this.parcelId = parcelId;
        this.agentUserId = agentUserId;
        this.bookingId = bookingId;
        this.status = AssignmentStatus.ASSIGNED;
        this.createdAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public UUID getParcelId() {
        return parcelId;
    }

    public UUID getAgentUserId() {
        return agentUserId;
    }

    public UUID getBookingId() {
        return bookingId;
    }

    public AssignmentStatus getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void changeStatus(AssignmentStatus status) {
        this.status = status;
    }
}
