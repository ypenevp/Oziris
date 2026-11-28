package com.oziris.server.profile.dto.response;

import com.oziris.server.profile.entity.CitizenChild;
import java.time.LocalDate;
import java.time.Period;

public record ChildResponse(LocalDate dateOfBirth, Integer age, Integer schoolGrade, Integer disabilityPercentage) {
    public static ChildResponse from(CitizenChild child, LocalDate today) {
        return new ChildResponse(child.getDateOfBirth(),
                child.getDateOfBirth() == null ? null : Period.between(child.getDateOfBirth(), today).getYears(),
                child.getSchoolGrade(), child.getDisabilityPercentage());
    }
}
