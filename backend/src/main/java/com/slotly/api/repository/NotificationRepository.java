package com.slotly.api.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.NotificationEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<NotificationEntity, UUID> {

    List<NotificationEntity> findAllByUserIdOrderByCreatedAtDesc(UUID userId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select notification from NotificationEntity notification where notification.id = :id and notification.userId = :userId")
    Optional<NotificationEntity> findLockedByIdAndUserId(
            @Param("id") UUID id,
            @Param("userId") UUID userId);
}
