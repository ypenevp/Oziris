package com.oziris.server.notification.controller;

import com.oziris.server.notification.dto.request.NotificationSettingsRequest;
import com.oziris.server.notification.dto.response.NotificationSettingsResponse;
import com.oziris.server.notification.service.NotificationService;
import com.oziris.server.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/notifications/settings")
public class NotificationController {
    private final NotificationService notificationService;
    public NotificationController(NotificationService notificationService) { this.notificationService = notificationService; }

    @GetMapping
    public ResponseEntity<NotificationSettingsResponse> get(@CurrentUser Long userId) {
        return ResponseEntity.ok(notificationService.get(userId));
    }

    @PutMapping
    public ResponseEntity<NotificationSettingsResponse> update(@CurrentUser Long userId,
            @Valid @RequestBody NotificationSettingsRequest request) {
        return ResponseEntity.ok(notificationService.update(userId, request));
    }
}
