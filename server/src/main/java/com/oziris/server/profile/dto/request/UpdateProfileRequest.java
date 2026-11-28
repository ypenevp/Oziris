package com.oziris.server.profile.dto.request;

import com.oziris.server.profile.entity.EducationLevel;
import com.oziris.server.profile.entity.EmploymentStatus;
import com.oziris.server.profile.entity.MaritalStatus;
import com.oziris.server.profile.entity.StudentStatus;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record UpdateProfileRequest(
        @Positive
        Long municipalityId,

        MaritalStatus maritalStatus,

        EducationLevel educationLevel,

        StudentStatus studentStatus,

        EmploymentStatus employmentStatus,

        Boolean registeredAtLabourOffice,

        Boolean healthInsured,

        @Min(0)
        @Max(100)
        Integer disabilityPercentage,

        @PositiveOrZero
        @Digits(integer = 8, fraction = 2)
        BigDecimal monthlyIncomePerHouseholdMember,

        Boolean ownsVehicle,

        Boolean ownsRealEstate,

        Boolean hasHousingLoan,

        @Min(0)
        Integer numberOfChildren
) {
}
