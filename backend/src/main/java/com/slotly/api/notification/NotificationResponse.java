package com.slotly.api.notification;

import java.time.Instant;
import java.util.UUID;

import com.slotly.api.domain.NotificationEntity;

public record NotificationResponse(
        UUID id,
        String kind,
        String title,
        String message,
        boolean read,
        Instant createdAt) {

    public static NotificationResponse from(NotificationEntity notification) {
        return new NotificationResponse(
                notification.getId(),
                notification.getKind(),
                notification.getTitle(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt());
    }
}
