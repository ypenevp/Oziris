package com.oziris.server.dataprocessing.service;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.rule.model.ProfileFields;
import com.oziris.server.rule.service.RuleValidationService;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class RuleSchemaService {
    public static final int MAX_RULES = 8;

    public Map<String, Object> schema(SourceCategory category, Collection<String> evidenceIds) {
        Map<String, Object> condition = condition(4);
        Map<String, Object> deadline = object(Map.of(
                "description", type("string"), "type", enumeration("ABSOLUTE", "ANNUAL", "PROFILE_DATE_OFFSET", "TEXT_ONLY"),
                "date", nullableDate(), "month", nullable(type("integer")),
                "day", nullable(type("integer")), "field", nullable(enumeration("identityCardExpiryDate")),
                "offsetDays", nullable(type("integer"))));

        String ruleType = category == SourceCategory.ADMINISTRATIVE ? "OBLIGATION" : "RIGHT";
        Map<String, Object> rule = object(Map.ofEntries(
                Map.entry("type", enumeration(ruleType)),
                Map.entry("title", type("string")), Map.entry("description", type("string")),
                Map.entry("legalBasis", type("string")), Map.entry("institution", type("string")),
                Map.entry("conditions", condition), Map.entry("exceptions", nullable(condition)),
                Map.entry("benefit", nullable(type("string"))), Map.entry("requiredDocuments", array(type("string"), 20)),
                Map.entry("deadlines", array(deadline, 10)), Map.entry("validFrom", nullableDate()),
                Map.entry("validTo", nullableDate()), Map.entry("missingFields", array(type("string"), 20)),
                Map.entry("evidence", enumeration(evidenceIds.toArray(String[]::new)))));
        return object(Map.of("rules", array(rule, MAX_RULES)));
    }

    private Map<String, Object> condition(int depth) {
        Map<String, ProfileFields.Type> fields = new TreeMap<>(ProfileFields.PROFILE);
        fields.putAll(ProfileFields.CHILD);
        List<Map<String, Object>> variants = new ArrayList<>();
        Map<String, Object> emptyRules = array(type("null"), 0);

        for (ProfileFields.Type fieldType : ProfileFields.Type.values()) {
            String[] names = fields.entrySet().stream()
                    .filter(e -> e.getValue() == fieldType && !RuleValidationService.enumValues().containsKey(e.getKey()))
                    .map(Map.Entry::getKey).toArray(String[]::new);
            if (names.length == 0) continue;
            Map<String, Object> value = switch (fieldType) {
                case NUMBER -> type("number");
                case BOOLEAN -> type("boolean");
                case DATE -> isoDate();
                case TEXT -> type("string");
            };
            String[] comparisons = fieldType == ProfileFields.Type.NUMBER || fieldType == ProfileFields.Type.DATE
                    ? new String[]{"EQ", "NE", "GT", "GTE", "LT", "LTE"} : new String[]{"EQ", "NE"};
            variants.add(node(enumeration(comparisons), enumeration(names), value, emptyRules, type("null")));
            variants.add(node(enumeration("IN"), enumeration(names), array(value, 20), emptyRules, type("null")));
        }

        RuleValidationService.enumValues().entrySet().stream().sorted(Map.Entry.comparingByKey()).forEach(e -> {
            Map<String, Object> value = enumeration(e.getValue().toArray(String[]::new));
            variants.add(node(enumeration("EQ", "NE"), enumeration(e.getKey()), value, emptyRules, type("null")));
            variants.add(node(enumeration("IN"), enumeration(e.getKey()), array(value, 20), emptyRules, type("null")));
        });

        String[] dates = fields.entrySet().stream().filter(e -> e.getValue() == ProfileFields.Type.DATE)
                .map(Map.Entry::getKey).toArray(String[]::new);
        variants.add(node(enumeration("FIELD_GTE", "FIELD_LTE"), enumeration(dates), enumeration(dates), emptyRules, type("null")));
        variants.add(node(enumeration("KNOWN"), enumeration(fields.keySet().toArray(String[]::new)), type("null"), emptyRules, type("null")));
        variants.add(node(enumeration("UNKNOWN"), type("null"), type("null"), emptyRules, type("string")));
        variants.add(node(enumeration("TRUE"), type("null"), type("null"), emptyRules, type("null")));

        if (depth > 0) {
            variants.add(node(enumeration("AND", "OR", "NOT", "ANY_CHILD", "ALL_CHILD"), type("null"),
                    type("null"), array(condition(depth - 1), 12), type("null")));
        }
        // Child scope and group arity are additionally checked by the Java validator.
        return Map.of("anyOf", variants);
    }

    private Map<String, Object> node(Map<String, Object> operator, Map<String, Object> field,
                                     Map<String, Object> value, Map<String, Object> rules, Map<String, Object> reason) {
        return object(Map.of("operator", operator, "field", field, "value", value, "rules", rules, "reason", reason));
    }

    private Map<String, Object> object(Map<String, ?> properties) {
        return Map.of("type", "object", "properties", new TreeMap<>(properties),
                "required", new TreeSet<>(properties.keySet()), "additionalProperties", false);
    }

    private Map<String, Object> type(String type) { return Map.of("type", type); }
    private Map<String, Object> enumeration(String... values) { return Map.of("type", "string", "enum", List.of(values)); }
    private Map<String, Object> isoDate() {
        return Map.of("type", "string", "pattern", "^[0-9]{4}-[0-9]{2}-[0-9]{2}$");
    }
    private Map<String, Object> nullableDate() {
        // Unknown validity/deadline dates must be null, never a symbolic placeholder.
        return Map.of("anyOf", List.of(type("null"), isoDate()));
    }
    private Map<String, Object> nullable(Map<String, Object> value) { return Map.of("anyOf", List.of(value, type("null"))); }
    private Map<String, Object> array(Map<String, Object> item, int max) { return Map.of("type", "array", "items", item, "maxItems", max); }
}
