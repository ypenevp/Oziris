package com.oziris.server.profile.dto.response;

import com.oziris.server.profile.entity.*;
import java.math.BigDecimal;
import java.time.*;
import java.util.List;

public record ProfileResponse(
        Long id, LocalDate dateOfBirth, int age, BiologicalSex biologicalSex, Citizenship citizenship,
        String region, MaritalStatus maritalStatus, EducationLevel educationLevel, StudentStatus studentStatus,
        EmploymentStatus employmentStatus, Boolean registeredAtLabourOffice, Boolean healthInsured,
        Integer disabilityPercentage, BigDecimal monthlyIncome, Boolean isSingleParent, Boolean expectingChild,
        LocalDate identityCardExpiryDate, Integer numberOfChildren, List<ChildResponse> children, Instant updatedAt
) {
    public static ProfileResponse from(CitizenProfile profile) {
        LocalDate today = LocalDate.now(ZoneId.of("Europe/Sofia"));
        List<ChildResponse> children = profile.isChildrenKnown()
                ? profile.getChildren().stream().map(child -> ChildResponse.from(child, today)).toList() : null;
        return new ProfileResponse(profile.getId(), profile.getDateOfBirth(),
                Period.between(profile.getDateOfBirth(), today).getYears(),
                profile.getBiologicalSex(), profile.getCitizenship(), profile.getRegion(),
                profile.getMaritalStatus(), profile.getEducationLevel(), profile.getStudentStatus(),
                profile.getEmploymentStatus(), profile.getRegisteredAtLabourOffice(), profile.getHealthInsured(),
                profile.getDisabilityPercentage(), profile.getMonthlyIncome(), profile.getSingleParent(),
                profile.getExpectingChild(), profile.getIdentityCardExpiryDate(),
                children == null ? null : children.size(), children, profile.getUpdatedAt());
    }
}
