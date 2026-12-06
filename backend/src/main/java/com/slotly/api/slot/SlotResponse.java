package com.slotly.api.slot;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record SlotResponse(
        UUID id,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        int capacity,
        int bookedCount,
        int availableCapacity) {
}
