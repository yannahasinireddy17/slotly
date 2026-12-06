package com.slotly.api.domain;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "delivery_slots")
public class DeliverySlotEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "delivery_date", nullable = false)
    private LocalDate deliveryDate;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(nullable = false)
    private int capacity;

    @Column(name = "booked_count", nullable = false)
    private int bookedCount;

    @Column(nullable = false)
    private boolean active = true;

    protected DeliverySlotEntity() {
    }

    public DeliverySlotEntity(LocalDate deliveryDate, LocalTime startTime, LocalTime endTime, int capacity) {
        this.deliveryDate = deliveryDate;
        this.startTime = startTime;
        this.endTime = endTime;
        this.capacity = capacity;
    }

    public UUID getId() {
        return id;
    }

    public LocalDate getDeliveryDate() {
        return deliveryDate;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public int getCapacity() {
        return capacity;
    }

    public int getBookedCount() {
        return bookedCount;
    }

    public boolean isActive() {
        return active;
    }

    public int getAvailableCapacity() {
        return capacity - bookedCount;
    }

    public void reserve() {
        bookedCount++;
    }

    public void release() {
        if (bookedCount <= 0) {
            throw new IllegalStateException("Cannot release capacity from an empty slot.");
        }
        bookedCount--;
    }
}
