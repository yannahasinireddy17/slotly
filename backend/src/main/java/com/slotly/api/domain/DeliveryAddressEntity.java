package com.slotly.api.domain;

import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "delivery_addresses")
public class DeliveryAddressEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "user_id", nullable = false)
    private UUID userId;

    @Column(nullable = false, length = 60)
    private String label;

    @Column(name = "address_line", nullable = false, length = 240)
    private String addressLine;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(name = "postal_code", nullable = false, length = 24)
    private String postalCode;

    @Column(name = "is_default", nullable = false)
    private boolean defaultAddress;

    protected DeliveryAddressEntity() {
    }

    public DeliveryAddressEntity(
            UUID userId,
            String label,
            String addressLine,
            String city,
            String postalCode,
            boolean defaultAddress) {
        this.userId = userId;
        this.label = label;
        this.addressLine = addressLine;
        this.city = city;
        this.postalCode = postalCode;
        this.defaultAddress = defaultAddress;
    }

    public UUID getId() {
        return id;
    }

    public UUID getUserId() {
        return userId;
    }

    public String getLabel() {
        return label;
    }

    public String getAddressLine() {
        return addressLine;
    }

    public String getCity() {
        return city;
    }

    public String getPostalCode() {
        return postalCode;
    }

    public boolean isDefaultAddress() {
        return defaultAddress;
    }

    public void update(
            String label,
            String addressLine,
            String city,
            String postalCode,
            boolean defaultAddress) {
        this.label = label;
        this.addressLine = addressLine;
        this.city = city;
        this.postalCode = postalCode;
        this.defaultAddress = defaultAddress;
    }

    public void setDefaultAddress(boolean defaultAddress) {
        this.defaultAddress = defaultAddress;
    }
}
