package com.oziris.server.profile.dto.request;

import jakarta.validation.constraints.*;
import java.time.LocalDate;

public record ChildRequest(
        @PastOrPresent LocalDate dateOfBirth,
        @Min(0) @Max(12) Integer schoolGrade,
        @Min(0) @Max(100) Integer disabilityPercentage
) {}
