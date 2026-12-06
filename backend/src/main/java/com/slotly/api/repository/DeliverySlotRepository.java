package com.slotly.api.repository;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.DeliverySlotEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DeliverySlotRepository extends JpaRepository<DeliverySlotEntity, UUID> {

    List<DeliverySlotEntity> findAllByDeliveryDateBetweenAndActiveTrueOrderByDeliveryDateAscStartTimeAsc(
            LocalDate from,
            LocalDate to);

    boolean existsByDeliveryDate(LocalDate date);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select slot from DeliverySlotEntity slot where slot.id = :id")
    Optional<DeliverySlotEntity> findLockedById(@Param("id") UUID id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select slot from DeliverySlotEntity slot where slot.id in :ids order by slot.id")
    List<DeliverySlotEntity> findAllLockedByIds(@Param("ids") Collection<UUID> ids);
}
