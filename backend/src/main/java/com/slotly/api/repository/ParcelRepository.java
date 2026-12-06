package com.slotly.api.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.ParcelEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ParcelRepository extends JpaRepository<ParcelEntity, UUID> {

    List<ParcelEntity> findAllByOwnerIdOrderByCreatedAtDesc(UUID ownerId);

    Optional<ParcelEntity> findByTrackingIdIgnoreCaseAndOwnerId(String trackingId, UUID ownerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select parcel from ParcelEntity parcel where parcel.id = :id and parcel.ownerId = :ownerId")
    Optional<ParcelEntity> findLockedByIdAndOwnerId(
            @Param("id") UUID id,
            @Param("ownerId") UUID ownerId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select parcel from ParcelEntity parcel where upper(parcel.trackingId) = upper(:trackingId)")
    Optional<ParcelEntity> findLockedByTrackingId(@Param("trackingId") String trackingId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select parcel from ParcelEntity parcel where parcel.id = :id")
    Optional<ParcelEntity> findLockedById(@Param("id") UUID id);

    Optional<ParcelEntity> findByIdAndOwnerId(UUID id, UUID ownerId);
}
