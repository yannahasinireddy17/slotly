package com.slotly.api.slot;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

import com.slotly.api.config.DeliverySlotProperties;
import com.slotly.api.domain.DeliverySlotEntity;
import com.slotly.api.repository.DeliverySlotRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DeliverySlotSeeder implements ApplicationRunner {

    private static final List<LocalTime> START_TIMES = List.of(
            LocalTime.of(9, 0),
            LocalTime.of(12, 0),
            LocalTime.of(15, 0),
            LocalTime.of(18, 0));

    private final DeliverySlotRepository slotRepository;
    private final DeliverySlotProperties properties;

    public DeliverySlotSeeder(DeliverySlotRepository slotRepository, DeliverySlotProperties properties) {
        this.slotRepository = slotRepository;
        this.properties = properties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        LocalDate today = LocalDate.now();
        for (int day = 0; day <= properties.daysAhead(); day++) {
            LocalDate date = today.plusDays(day);
            if (slotRepository.existsByDeliveryDate(date)) {
                continue;
            }
            List<DeliverySlotEntity> slots = new ArrayList<>();
            for (LocalTime start : START_TIMES) {
                slots.add(new DeliverySlotEntity(date, start, start.plusHours(3), properties.capacity()));
            }
            slotRepository.saveAll(slots);
        }
    }
}
