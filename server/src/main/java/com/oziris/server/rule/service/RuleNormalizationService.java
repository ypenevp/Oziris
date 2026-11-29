package com.oziris.server.rule.service;

import com.oziris.server.rule.model.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Service
public class RuleNormalizationService {

    public RuleDefinition normalize(RuleDefinition rule) {
        if (rule == null) throw new IllegalArgumentException("Missing rule");
        return new RuleDefinition(rule.type(), rule.title(), rule.description(), rule.legalBasis(), rule.institution(),
                normalizeCondition(rule.conditions(), false), normalizeCondition(rule.exceptions(), false),
                rule.benefit(), rule.requiredDocuments(), rule.deadlines(), rule.validFrom(), rule.validTo(),
                rule.missingFields(), rule.evidence());
    }

    private Condition normalizeCondition(Condition condition, boolean child) {
        if (condition == null) return null;
        boolean childRules = child || condition.operator() == Operator.ANY_CHILD || condition.operator() == Operator.ALL_CHILD;
        List<Condition> rules = condition.rules() == null ? List.of() : condition.rules().stream()
                .map(c -> normalizeCondition(c, childRules)).toList();
        Map<String, ProfileFields.Type> fields = child ? ProfileFields.CHILD : ProfileFields.PROFILE;
        Object value = condition.value();
        Operator operator = condition.operator();
        // The existing field-comparison operators have exactly the same semantics
        // as GTE/LTE against the dynamic "today" field, not a fixed import date.
        if (!child && condition.field() != null && fields.get(condition.field()) == ProfileFields.Type.DATE
                && "today".equals(value)) {
            if (operator == Operator.GTE) operator = Operator.FIELD_GTE;
            else if (operator == Operator.LTE) operator = Operator.FIELD_LTE;
        }
        if (condition.field() != null && fields.get(condition.field()) == ProfileFields.Type.NUMBER) {
            if (condition.operator() == Operator.IN && value instanceof List<?> values) {
                value = values.stream().map(this::normalizeNumber).toList();
            } else {
                value = normalizeNumber(value);
            }
        }
        return new Condition(operator, condition.field(), value, rules, condition.reason());
    }

    private Object normalizeNumber(Object value) {
        if (value instanceof Number n) return new BigDecimal(n.toString()).stripTrailingZeros();
        if (value instanceof String text && text.strip().matches("[+-]?\\d+(\\.\\d+)?")) {
            return new BigDecimal(text.strip()).stripTrailingZeros();
        }
        // Do not interpret currency, percentages, comma decimals, ranges or unknown fields.
        return value;
    }
}
