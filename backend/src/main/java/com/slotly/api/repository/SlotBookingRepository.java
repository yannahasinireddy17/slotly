package com.slotly.api.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.BookingStatus;
import com.slotly.api.domain.SlotBookingEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SlotBookingRepository extends JpaRepository<SlotBookingEntity, UUID> {

    Optional<SlotBookingEntity> findFirstByParcelIdAndStatus(UUID parcelId, BookingStatus status);

    List<SlotBookingEntity> findAllByCustomerIdOrderByCreatedAtDesc(UUID customerId);

    Optional<SlotBookingEntity> findByIdAndCustomerId(UUID id, UUID customerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select booking from SlotBookingEntity booking where booking.id = :id and booking.customerId = :customerId")
    Optional<SlotBookingEntity> findLockedByIdAndCustomerId(
            @Param("id") UUID id,
            @Param("customerId") UUID customerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select booking from SlotBookingEntity booking where booking.parcelId = :parcelId and booking.status = :status")
    Optional<SlotBookingEntity> findLockedByParcelIdAndStatus(
            @Param("parcelId") UUID parcelId,
            @Param("status") BookingStatus status);
}
