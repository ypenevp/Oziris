package com.oziris.server.notification.dto.request;

import jakarta.validation.constraints.*;
public record NotificationSettingsRequest(@NotNull Boolean enabled, @NotNull @Min(1) @Max(90) Integer daysBefore) {}
