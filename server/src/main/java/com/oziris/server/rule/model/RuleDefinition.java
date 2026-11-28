package com.oziris.server.rule.model;
import java.util.List;
public record RuleDefinition(
        RuleType type, String title, String description, String legalBasis, String institution,
        Condition conditions, Condition exceptions, String benefit, List<String> requiredDocuments,
        List<Deadline> deadlines, String validFrom, String validTo, List<String> missingFields,
        String evidence
) {}
