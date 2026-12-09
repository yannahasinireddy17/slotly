package com.slotly.api.notification;

import java.util.List;
import java.util.UUID;

import com.slotly.api.common.ApiException;
import com.slotly.api.domain.NotificationEntity;
import com.slotly.api.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> list(UUID userId) {
        return notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Transactional
    public NotificationResponse markRead(UUID userId, UUID id) {
        NotificationEntity notification = notificationRepository.findLockedByIdAndUserId(id, userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification was not found."));
        notification.markRead();
        return NotificationResponse.from(notification);
    }

    @Transactional
    public List<NotificationResponse> markAllRead(UUID userId) {
        return notificationRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .peek(NotificationEntity::markRead)
                .map(NotificationResponse::from)
                .toList();
    }
}
