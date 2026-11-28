package com.oziris.server.simulation.service;

import com.oziris.server.eligibility.dto.response.EligibilityResult;
import com.oziris.server.eligibility.service.EligibilityService;
import com.oziris.server.profile.service.*;
import com.oziris.server.profile.dto.request.ChildRequest;
import com.oziris.server.rule.model.ProfileFields;
import com.oziris.server.simulation.dto.request.SimulationRequest;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.*;

@Service
public class SimulationService {
    private final ProfileService profiles;
    private final MunicipalityService municipalities;
    private final EligibilityService eligibility;

    public SimulationService(ProfileService profiles, MunicipalityService municipalities, EligibilityService eligibility) {
        this.profiles = profiles;
        this.municipalities = municipalities;
        this.eligibility = eligibility;
    }

    public List<EligibilityResult> simulate(Long userId, SimulationRequest request) {
        LocalDate today = LocalDate.now(EligibilityService.ZONE);
        var profile = profiles.getProfile(userId);
        Map<String,Object> facts = ProfileFields.from(profile, today);
        if (request.age() != null) {
            facts.put("age", request.age());
            if (!Objects.equals(request.age(), profile.age())) facts.put("dateOfBirth", null);
        }
        replace(facts, "biologicalSex", request.biologicalSex());
        replace(facts, "region", municipalities.validateRegion(request.region()));
        replace(facts, "maritalStatus", request.maritalStatus());
        replace(facts, "educationLevel", request.educationLevel());
        replace(facts, "studentStatus", request.studentStatus());
        replace(facts, "employmentStatus", request.employmentStatus());
        replace(facts, "registeredAtLabourOffice", request.registeredAtLabourOffice());
        replace(facts, "healthInsured", request.healthInsured());
        replace(facts, "disabilityPercentage", request.disabilityPercentage());
        replace(facts, "monthlyIncome", request.monthlyIncome());
        replace(facts, "isSingleParent", request.isSingleParent());
        replace(facts, "expectingChild", request.expectingChild());
        replace(facts, "identityCardExpiryDate", request.identityCardExpiryDate());
        if (request.children() != null) {
            if (request.numberOfChildren() != null && request.numberOfChildren() != request.children().size())
                throw new IllegalArgumentException("Number of children must match the list");
            facts.put("children", request.children().stream().map(child -> childFacts(child, today)).toList());
            facts.put("numberOfChildren", request.children().size());
        } else if (request.numberOfChildren() != null && !Objects.equals(request.numberOfChildren(), facts.get("numberOfChildren"))) {
            facts.put("numberOfChildren", request.numberOfChildren());
            facts.put("children", Collections.nCopies(request.numberOfChildren(), Map.of()));
        }
        return eligibility.evaluate(facts, today, false);
    }

    private Map<String,Object> childFacts(ChildRequest child, LocalDate today) {
        Map<String,Object> facts = new HashMap<>();
        facts.put("dateOfBirth", child.dateOfBirth());
        facts.put("age", child.dateOfBirth() == null ? null : Period.between(child.dateOfBirth(), today).getYears());
        facts.put("schoolGrade", child.schoolGrade());
        facts.put("disabilityPercentage", child.disabilityPercentage());
        return facts;
    }

    private void replace(Map<String,Object> facts, String field, Object value) {
        if (value != null) facts.put(field, value);
    }
}
