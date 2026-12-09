package com.slotly.api.notification;

import java.util.List;
import java.util.UUID;

import com.slotly.api.auth.CurrentUser;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<NotificationResponse> list(Authentication authentication) {
        return notificationService.list(CurrentUser.id(authentication));
    }

    @PatchMapping("/{id}/read")
    public NotificationResponse markRead(@PathVariable UUID id, Authentication authentication) {
        return notificationService.markRead(CurrentUser.id(authentication), id);
    }

    @PatchMapping("/read-all")
    public List<NotificationResponse> markAllRead(Authentication authentication) {
        return notificationService.markAllRead(CurrentUser.id(authentication));
    }
}
