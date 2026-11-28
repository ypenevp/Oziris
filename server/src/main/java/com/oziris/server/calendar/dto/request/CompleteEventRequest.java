package com.oziris.server.calendar.dto.request;
import jakarta.validation.constraints.NotNull;
public record CompleteEventRequest(@NotNull Boolean completed) {}
