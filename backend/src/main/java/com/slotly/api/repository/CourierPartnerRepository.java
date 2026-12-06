package com.slotly.api.repository;

import java.util.Optional;
import java.util.UUID;

import com.slotly.api.domain.CourierPartnerEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CourierPartnerRepository extends JpaRepository<CourierPartnerEntity, UUID> {

    Optional<CourierPartnerEntity> findByNameIgnoreCase(String name);
}
