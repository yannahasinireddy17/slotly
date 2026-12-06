package com.slotly.api.repository;

import java.util.List;
import java.util.UUID;

import com.slotly.api.domain.TrackingEventEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TrackingEventRepository extends JpaRepository<TrackingEventEntity, UUID> {

    List<TrackingEventEntity> findAllByParcelIdOrderByOccurredAtDesc(UUID parcelId);
}
