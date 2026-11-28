package com.oziris.server.notification.service;

import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.exception.custom.ResourceNotFoundException;
import com.oziris.server.notification.dto.request.NotificationSettingsRequest;
import com.oziris.server.notification.dto.response.NotificationSettingsResponse;
import com.oziris.server.notification.entity.NotificationSettings;
import com.oziris.server.notification.repository.NotificationSettingsRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {
    private final NotificationSettingsRepository repository;
    private final UserRepository users;

    public NotificationService(NotificationSettingsRepository repository, UserRepository users) {
        this.repository = repository;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public NotificationSettingsResponse get(Long userId) {
        return repository.findById(userId).map(NotificationSettingsResponse::from)
                .orElse(new NotificationSettingsResponse(false, 7));
    }

    @Transactional
    public NotificationSettingsResponse update(Long userId, NotificationSettingsRequest request) {
        users.findByIdForUpdate(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        NotificationSettings settings = repository.findById(userId).orElseGet(NotificationSettings::new);
        settings.setUserId(userId);
        settings.setEnabled(request.enabled());
        settings.setDaysBefore(request.daysBefore());
        return NotificationSettingsResponse.from(repository.saveAndFlush(settings));
    }
}
