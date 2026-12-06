package com.slotly.api.repository;

import java.util.UUID;

import com.slotly.api.domain.DeliveryAgentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryAgentRepository extends JpaRepository<DeliveryAgentEntity, UUID> {
}
