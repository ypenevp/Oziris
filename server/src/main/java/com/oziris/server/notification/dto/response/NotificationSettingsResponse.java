package com.oziris.server.notification.dto.response;

import com.oziris.server.notification.entity.NotificationSettings;
public record NotificationSettingsResponse(boolean enabled, int daysBefore) {
    public static NotificationSettingsResponse from(NotificationSettings settings) {
        return new NotificationSettingsResponse(settings.isEnabled(), settings.getDaysBefore());
    }
}
