package com.slotly.api.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.DeliveryAssignmentEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DeliveryAssignmentRepository extends JpaRepository<DeliveryAssignmentEntity, UUID> {

    List<DeliveryAssignmentEntity> findAllByAgentUserIdOrderByCreatedAtDesc(UUID agentUserId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select assignment from DeliveryAssignmentEntity assignment where assignment.id = :id and assignment.agentUserId = :agentUserId")
    Optional<DeliveryAssignmentEntity> findLockedByIdAndAgentUserId(
            @Param("id") UUID id,
            @Param("agentUserId") UUID agentUserId);
}
