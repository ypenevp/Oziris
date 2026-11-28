package com.oziris.server.profile.dto.response;

import com.oziris.server.profile.entity.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;

public record ProfileResponse(
        Long id,
        LocalDate dateOfBirth,
        int age,
        BiologicalSex biologicalSex,
        Citizenship citizenship,
        MunicipalityResponse municipality,
        MaritalStatus maritalStatus,
        EducationLevel educationLevel,
        StudentStatus studentStatus,
        EmploymentStatus employmentStatus,
        Boolean registeredAtLabourOffice,
        Boolean healthInsured,
        Integer disabilityPercentage,
        BigDecimal monthlyIncomePerHouseholdMember,
        Boolean ownsVehicle,
        Boolean ownsRealEstate,
        Boolean hasHousingLoan,
        Integer numberOfChildren,
        Instant updatedAt
) {

    public static ProfileResponse from(CitizenProfile p) {
        return new ProfileResponse(
                p.getId(),
                p.getDateOfBirth(),
                Period.between(p.getDateOfBirth(), LocalDate.now()).getYears(),
                p.getBiologicalSex(),
                p.getCitizenship(),
                p.getMunicipality() == null ? null : MunicipalityResponse.from(p.getMunicipality()),
                p.getMaritalStatus(),
                p.getEducationLevel(),
                p.getStudentStatus(),
                p.getEmploymentStatus(),
                p.getRegisteredAtLabourOffice(),
                p.getHealthInsured(),
                p.getDisabilityPercentage(),
                p.getMonthlyIncomePerHouseholdMember(),
                p.getOwnsVehicle(),
                p.getOwnsRealEstate(),
                p.getHasHousingLoan(),
                p.getNumberOfChildren(),
                p.getUpdatedAt()
        );
    }
}
