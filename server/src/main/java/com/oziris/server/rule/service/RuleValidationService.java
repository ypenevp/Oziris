package com.oziris.server.rule.service;

import com.oziris.server.rule.model.*;
import com.oziris.server.profile.entity.*;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.LocalDate;
import java.time.MonthDay;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
public class RuleValidationService {
    private static final Map<String, Class<? extends Enum<?>>> ENUMS = Map.of(
            "biologicalSex", BiologicalSex.class, "citizenship", Citizenship.class,
            "maritalStatus", MaritalStatus.class, "educationLevel", EducationLevel.class,
            "studentStatus", StudentStatus.class, "employmentStatus", EmploymentStatus.class
    );

    public static Map<String, List<String>> enumValues() {
        Map<String, List<String>> values = new TreeMap<>();
        ENUMS.forEach((field, type) -> values.put(field, Arrays.stream(type.getEnumConstants())
                .map(Enum::name).toList()));
        return Collections.unmodifiableMap(values);
    }

    public void validate(RuleDefinition rule, String sourceText) {
        require(rule != null && rule.type() != null, "Missing rule type");
        require(nonblank(rule.title()) && rule.title().length() <= 300 && nonblank(rule.description()), "Missing title or description");
        require(nonblank(rule.legalBasis()) && nonblank(rule.institution()), "Missing legal basis or institution");
        require(nonblank(rule.evidence()) && normalize(rule.evidence()).length() >= 20
                && sourceText != null && normalize(sourceText).contains(normalize(rule.evidence())), "Evidence not found in source");
        validateCondition(rule.conditions(), false, 0);
        if (rule.exceptions() != null) validateCondition(rule.exceptions(), false, 0);
        require(rule.requiredDocuments() != null && rule.requiredDocuments().stream().allMatch(this::nonblank), "Invalid documents");
        require(rule.missingFields() != null && rule.missingFields().stream().allMatch(this::nonblank), "Invalid missing fields");
        require(rule.deadlines() != null && rule.deadlines().size() <= 20, "Invalid deadlines");
        for (Deadline deadline : rule.deadlines()) validateDeadline(deadline);
        LocalDate from = date(rule.validFrom(), "validFrom"), to = date(rule.validTo(), "validTo");
        require(from == null || to == null || !from.isAfter(to), "Invalid validity period");
    }

    public void requirePersonal(RuleDefinition rule) {
        require(isPersonal(rule), "Rule must depend on at least one personal characteristic besides citizenship");
    }

    public boolean isPersonal(RuleDefinition rule) {
        return rule != null && dependsOnPerson(rule.conditions());
    }

    private boolean dependsOnPerson(Condition c) {
        if (c == null || c.operator() == null) return false;
        return switch (c.operator()) {
            case TRUE, UNKNOWN -> false;
            case FIELD_GTE, FIELD_LTE -> true;
            case AND, OR, NOT, ANY_CHILD, ALL_CHILD -> c.rules() != null && c.rules().stream().anyMatch(this::dependsOnPerson);
            default -> c.field() != null && !"citizenship".equals(c.field()) && !"today".equals(c.field());
        };
    }

    public void validateCondition(Condition c, boolean child, int depth) {
        require(c != null && c.operator() != null && depth < 12, "Invalid condition");
        List<Condition> sub = c.rules() == null ? List.of() : c.rules();
        if (Set.of(Operator.AND, Operator.OR, Operator.NOT, Operator.ANY_CHILD, Operator.ALL_CHILD).contains(c.operator())) {
            require(c.field() == null && c.value() == null, "Logical groups must not contain a field or value");
        }
        switch (c.operator()) {
            case AND, OR -> {
                require(!sub.isEmpty() && sub.size() <= 30, "Invalid logical group");
                sub.forEach(item -> validateCondition(item, child, depth + 1));
            }
            case NOT -> {
                require(sub.size() == 1, "NOT takes one condition");
                validateCondition(sub.getFirst(), child, depth + 1);
            }
            case ANY_CHILD, ALL_CHILD -> {
                require(!child && sub.size() == 1, "Child operator takes one condition");
                validateCondition(sub.getFirst(), true, depth + 1);
            }
            case UNKNOWN -> require(nonblank(c.reason()) && sub.isEmpty() && c.field() == null && c.value() == null, "Invalid UNKNOWN condition");
            case TRUE -> require(sub.isEmpty() && c.field() == null && c.value() == null, "Invalid TRUE condition");
            default -> {
                Map<String, ProfileFields.Type> fields = child ? ProfileFields.CHILD : ProfileFields.PROFILE;
                require(c.field() != null && fields.containsKey(c.field()) && sub.isEmpty(), "Unknown profile field: " + c.field());
                ProfileFields.Type type = fields.get(c.field());
                if (Set.of(Operator.GT, Operator.GTE, Operator.LT, Operator.LTE).contains(c.operator())) {
                    require(type == ProfileFields.Type.NUMBER || type == ProfileFields.Type.DATE, "Invalid comparison");
                }
                if (c.operator() == Operator.KNOWN) {
                    require(c.value() == null, "KNOWN requires null value");
                } else if (c.operator() == Operator.FIELD_GTE || c.operator() == Operator.FIELD_LTE) {
                    require(c.value() instanceof String name && fields.get(name) == ProfileFields.Type.DATE
                            && type == ProfileFields.Type.DATE, "Expected two date fields");
                } else if (c.operator() == Operator.IN) {
                    require(c.value() instanceof List<?> list && !list.isEmpty() && list.size() <= 50, "IN requires values");
                    for (Object item : (List<?>) c.value()) validateValue(c.field(), type, item, child);
                } else validateValue(c.field(), type, c.value(), child);
            }
        }
    }

    private void validateValue(String field, ProfileFields.Type type, Object value, boolean child) {
        switch (type) {
            case NUMBER -> {
                require(value instanceof Number, "Expected number for " + field);
                new BigDecimal(value.toString());
            }
            case BOOLEAN -> require(value instanceof Boolean, "Expected boolean for " + field);
            case DATE -> {
                require(value instanceof String, "Expected ISO date");
                require(date((String) value, "condition.value for " + field) != null, "Expected date");
            }
            case TEXT -> {
                require(value instanceof String s && nonblank(s), "Expected text");
                if (!child && ENUMS.containsKey(field)) {
                    require(Arrays.stream(ENUMS.get(field).getEnumConstants())
                            .anyMatch(e -> e.name().equals(value)), "Invalid enum value");
                }
            }
        }
    }

    private void validateDeadline(Deadline d) {
        require(d != null && nonblank(d.description()) && nonblank(d.type()), "Invalid deadline");
        switch (d.type()) {
            case "ABSOLUTE" -> require(date(d.date(), "deadline.date") != null, "Missing absolute deadline");
            case "ANNUAL" -> {
                require(d.month() != null && d.day() != null, "Missing annual deadline");
                MonthDay.of(d.month(), d.day());
            }
            case "PROFILE_DATE_OFFSET" -> require(d.field() != null
                    && d.field().equals("identityCardExpiryDate")
                    && d.offsetDays() != null && Math.abs((long) d.offsetDays()) <= 3650, "Invalid relative deadline");
            case "TEXT_ONLY" -> {}
            default -> throw new IllegalArgumentException("Unsupported deadline type");
        }
    }

    private LocalDate date(String value, String field) {
        if (value == null) return null;
        if (value.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}")) {
            try {
                return LocalDate.parse(value);
            } catch (DateTimeParseException ignored) {
                // A syntactically valid string can still be an invalid calendar date.
            }
        }
        String hint = field.startsWith("condition.value")
                ? "; compare against today using FIELD_GTE/FIELD_LTE if equivalent"
                : field.startsWith("valid") ? " or null if no explicit date in the source"
                : "; use TEXT_ONLY for an unsupported relative deadline";
        throw new IllegalArgumentException(field + ": expected yyyy-MM-dd" + hint);
    }
    private boolean nonblank(String value) { return value != null && !value.isBlank(); }
    private String normalize(String value) {
        return Normalizer.normalize(value, Normalizer.Form.NFC).replaceAll("(?U)\\s+", " ").strip();
    }
    private void require(boolean condition, String message) {
        if (!condition) throw new IllegalArgumentException(message);
    }
}
