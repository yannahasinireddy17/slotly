package com.slotly.api.domain;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "delivery_agents")
public class DeliveryAgentEntity {

    @Id
    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "vehicle_description", length = 160)
    private String vehicleDescription;

    @Column(nullable = false)
    private boolean active = true;

    protected DeliveryAgentEntity() {
    }

    public DeliveryAgentEntity(UUID userId, String vehicleDescription) {
        this.userId = userId;
        this.vehicleDescription = vehicleDescription;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getVehicleDescription() {
        return vehicleDescription;
    }

    public boolean isActive() {
        return active;
    }
}
