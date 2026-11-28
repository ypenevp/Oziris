package com.oziris.server.eligibility.service;

import com.oziris.server.eligibility.model.*;
import com.oziris.server.rule.model.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class ConditionEvaluator {
    public ConditionResult evaluate(Condition condition, Map<String, Object> facts) {
        if (condition == null || condition.operator() == null) return ConditionResult.unknown("Missing condition");
        return switch (condition.operator()) {
            case TRUE -> ConditionResult.matched();
            case UNKNOWN -> ConditionResult.unknown(condition.reason() == null ? "Unknown condition" : condition.reason());
            case AND -> combine(condition.rules().stream().map(c -> evaluate(c, facts)).toList(), true);
            case OR -> combine(condition.rules().stream().map(c -> evaluate(c, facts)).toList(), false);
            case NOT -> invert(evaluate(condition.rules().getFirst(), facts));
            case ANY_CHILD, ALL_CHILD -> evaluateChildren(condition, facts);
            default -> evaluateLeaf(condition, facts);
        };
    }

    public ConditionResult combine(List<ConditionResult> results, boolean and) {
        MatchStatus decisive = and ? MatchStatus.NOT_MATCHED : MatchStatus.MATCHED;
        if (results.stream().anyMatch(result -> result.status() == decisive))
            return new ConditionResult(decisive, List.of());
        List<String> missing = results.stream().filter(r -> r.status() == MatchStatus.INSUFFICIENT_DATA)
                .flatMap(r -> r.missingFields().stream()).distinct().toList();
        if (results.stream().anyMatch(r -> r.status() == MatchStatus.INSUFFICIENT_DATA))
            return new ConditionResult(MatchStatus.INSUFFICIENT_DATA, missing);
        return and ? ConditionResult.matched() : ConditionResult.notMatched();
    }

    public ConditionResult invert(ConditionResult result) {
        return switch (result.status()) {
            case MATCHED -> ConditionResult.notMatched();
            case NOT_MATCHED -> ConditionResult.matched();
            case INSUFFICIENT_DATA -> result;
        };
    }

    private ConditionResult evaluateChildren(Condition c, Map<String, Object> facts) {
        Object value = facts.get("children");
        if (!(value instanceof List<?> children)) return ConditionResult.unknown("children");
        if (children.isEmpty()) return ConditionResult.notMatched();
        List<ConditionResult> results = new ArrayList<>();
        for (Object child : children) {
            if (!(child instanceof Map<?,?> map)) return ConditionResult.unknown("children");
            Map<String,Object> childFacts = new HashMap<>();
            map.forEach((key, item) -> childFacts.put(String.valueOf(key), item));
            ConditionResult result = evaluate(c.rules().getFirst(), childFacts);
            results.add(new ConditionResult(result.status(), result.missingFields().stream().map(s -> "children." + s).toList()));
        }
        return combine(results, c.operator() == Operator.ALL_CHILD);
    }

    private ConditionResult evaluateLeaf(Condition c, Map<String,Object> facts) {
        Object actual = facts.get(c.field());
        if (actual == null) return ConditionResult.unknown(c.field());
        if (c.operator() == Operator.KNOWN) return ConditionResult.matched();
        try {
            Object expected = c.value();
            if (c.operator() == Operator.FIELD_GTE || c.operator() == Operator.FIELD_LTE) {
                expected = facts.get(String.valueOf(expected));
                if (expected == null) return ConditionResult.unknown(String.valueOf(c.value()));
            }
            if (c.operator() == Operator.IN) {
                boolean found = ((List<?>) expected).stream().anyMatch(item -> compare(actual,item) == 0);
                return found ? ConditionResult.matched() : ConditionResult.notMatched();
            }
            int comparison = compare(actual, expected);
            boolean matches = switch (c.operator()) {
                case EQ -> comparison == 0;
                case NE -> comparison != 0;
                case GT -> comparison > 0;
                case GTE, FIELD_GTE -> comparison >= 0;
                case LT -> comparison < 0;
                case LTE, FIELD_LTE -> comparison <= 0;
                default -> throw new IllegalArgumentException("Unsupported operator");
            };
            return matches ? ConditionResult.matched() : ConditionResult.notMatched();
        } catch (RuntimeException ex) {
            return ConditionResult.unknown(c.field());
        }
    }

    private int compare(Object actual, Object expected) {
        if (actual instanceof Number n && expected instanceof Number e)
            return new BigDecimal(n.toString()).compareTo(new BigDecimal(e.toString()));
        if (actual instanceof LocalDate date)
            return date.compareTo(expected instanceof LocalDate other ? other : LocalDate.parse((String) expected));
        if (actual instanceof Enum<?> e && expected instanceof String text) return e.name().compareTo(text);
        if (actual instanceof Boolean a && expected instanceof Boolean b) return Boolean.compare(a,b);
        if (actual instanceof String a && expected instanceof String b) return a.compareToIgnoreCase(b);
        throw new IllegalArgumentException("Incompatible comparison");
    }
}
