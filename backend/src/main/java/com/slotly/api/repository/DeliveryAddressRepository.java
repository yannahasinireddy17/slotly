package com.slotly.api.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.DeliveryAddressEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DeliveryAddressRepository extends JpaRepository<DeliveryAddressEntity, UUID> {

    List<DeliveryAddressEntity> findAllByUserIdOrderByDefaultAddressDescLabelAsc(UUID userId);

    boolean existsByUserIdAndDefaultAddressTrue(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select address from DeliveryAddressEntity address where address.id = :id and address.userId = :userId")
    Optional<DeliveryAddressEntity> findLockedByIdAndUserId(
            @Param("id") UUID id,
            @Param("userId") UUID userId);

    @Modifying
    @Query("update DeliveryAddressEntity address set address.defaultAddress = false where address.userId = :userId")
    int clearDefaultAddress(@Param("userId") UUID userId);
}
