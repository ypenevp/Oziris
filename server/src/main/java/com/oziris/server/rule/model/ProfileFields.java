package com.oziris.server.rule.model;

import com.oziris.server.profile.dto.response.*;
import java.util.*;
import java.time.LocalDate;

public final class ProfileFields {
    public enum Type { NUMBER, BOOLEAN, TEXT, DATE }

    public static final Map<String, Type> PROFILE = Map.ofEntries(
            Map.entry("age", Type.NUMBER), Map.entry("dateOfBirth", Type.DATE),
            Map.entry("biologicalSex", Type.TEXT), Map.entry("citizenship", Type.TEXT),
            Map.entry("region", Type.TEXT), Map.entry("maritalStatus", Type.TEXT),
            Map.entry("educationLevel", Type.TEXT), Map.entry("studentStatus", Type.TEXT),
            Map.entry("employmentStatus", Type.TEXT), Map.entry("registeredAtLabourOffice", Type.BOOLEAN),
            Map.entry("healthInsured", Type.BOOLEAN), Map.entry("disabilityPercentage", Type.NUMBER),
            Map.entry("monthlyIncome", Type.NUMBER), Map.entry("isSingleParent", Type.BOOLEAN),
            Map.entry("expectingChild", Type.BOOLEAN), Map.entry("identityCardExpiryDate", Type.DATE),
            Map.entry("numberOfChildren", Type.NUMBER), Map.entry("today", Type.DATE)
    );
    public static final Map<String, Type> CHILD = Map.of(
            "age", Type.NUMBER, "dateOfBirth", Type.DATE, "schoolGrade", Type.NUMBER,
            "disabilityPercentage", Type.NUMBER
    );

    private ProfileFields() {}

    public static Map<String, Object> from(ProfileResponse p, LocalDate today) {
        Map<String, Object> facts = new HashMap<>();
        facts.put("age", p.age()); facts.put("dateOfBirth", p.dateOfBirth());
        facts.put("biologicalSex", p.biologicalSex()); facts.put("citizenship", p.citizenship());
        facts.put("region", p.region()); facts.put("maritalStatus", p.maritalStatus());
        facts.put("educationLevel", p.educationLevel()); facts.put("studentStatus", p.studentStatus());
        facts.put("employmentStatus", p.employmentStatus()); facts.put("registeredAtLabourOffice", p.registeredAtLabourOffice());
        facts.put("healthInsured", p.healthInsured()); facts.put("disabilityPercentage", p.disabilityPercentage());
        facts.put("monthlyIncome", p.monthlyIncome()); facts.put("isSingleParent", p.isSingleParent());
        facts.put("expectingChild", p.expectingChild()); facts.put("identityCardExpiryDate", p.identityCardExpiryDate());
        facts.put("numberOfChildren", p.numberOfChildren()); facts.put("today", today);
        facts.put("children", p.children() == null ? null : p.children().stream().map(ProfileFields::child).toList());
        return facts;
    }

    private static Map<String, Object> child(ChildResponse c) {
        Map<String, Object> facts = new HashMap<>();
        facts.put("age", c.age()); facts.put("dateOfBirth", c.dateOfBirth());
        facts.put("schoolGrade", c.schoolGrade()); facts.put("disabilityPercentage", c.disabilityPercentage());
        return facts;
    }
}
