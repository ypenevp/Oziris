package com.oziris.server.profile.dto.request;

import com.oziris.server.profile.entity.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record UpdateProfileRequest(
        @Size(max = 100) String region,
        MaritalStatus maritalStatus,
        EducationLevel educationLevel,
        StudentStatus studentStatus,
        EmploymentStatus employmentStatus,
        Boolean registeredAtLabourOffice,
        Boolean healthInsured,
        @Min(0) @Max(100) Integer disabilityPercentage,
        @PositiveOrZero @Digits(integer = 8, fraction = 2) BigDecimal monthlyIncome,
        Boolean isSingleParent,
        Boolean expectingChild,
        LocalDate identityCardExpiryDate,
        @Size(max = 100) List<@NotNull @Valid ChildRequest> children
) {}
