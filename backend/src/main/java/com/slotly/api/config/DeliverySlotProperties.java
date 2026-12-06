package com.slotly.api.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@Validated
@ConfigurationProperties(prefix = "app.delivery-slots")
public record DeliverySlotProperties(
        @Min(1) @Max(1000) int capacity,
        @Min(1) @Max(31) int daysAhead) {
}
