package com.oziris.server.eligibility;

import com.oziris.server.eligibility.model.MatchStatus;
import com.oziris.server.eligibility.service.ConditionEvaluator;
import com.oziris.server.rule.model.*;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class ConditionEvaluatorTests {
    private final ConditionEvaluator evaluator = new ConditionEvaluator();

    @Test
    void evaluatesNumbersWithoutFloatingPointRounding() {
        assertEquals(MatchStatus.MATCHED, evaluator.evaluate(leaf("monthlyIncome", Operator.LTE, new BigDecimal("500.10")),
                Map.of("monthlyIncome", new BigDecimal("500.10"))).status());
    }

    @Test
    void missingDataIsNotFalseOrTrueByNegation() {
        Condition missing = leaf("monthlyIncome", Operator.GTE, 100);
        assertEquals(MatchStatus.INSUFFICIENT_DATA, evaluator.evaluate(group(Operator.NOT,missing),Map.of()).status());
        assertEquals(List.of("monthlyIncome"), evaluator.evaluate(missing,Map.of()).missingFields());
    }

    @Test
    void evaluatesThreeValuedAndAndOr() {
        Condition age = leaf("age",Operator.GTE,18);
        Condition income = leaf("monthlyIncome",Operator.LTE,500);
        assertEquals(MatchStatus.NOT_MATCHED,evaluator.evaluate(group(Operator.AND,age,income),Map.of("age",16)).status());
        assertEquals(MatchStatus.MATCHED,evaluator.evaluate(group(Operator.OR,age,income),Map.of("age",20)).status());
        assertEquals(MatchStatus.INSUFFICIENT_DATA,evaluator.evaluate(group(Operator.AND,age,income),Map.of("age",20)).status());
    }

    @Test
    void childCriteriaMustMatchTheSameChild() {
        Condition child = group(Operator.AND,leaf("age",Operator.LT,10),leaf("schoolGrade",Operator.EQ,8));
        assertEquals(MatchStatus.NOT_MATCHED,evaluator.evaluate(group(Operator.ANY_CHILD,child),
                Map.of("children",List.of(Map.of("age",7,"schoolGrade",1),Map.of("age",14,"schoolGrade",8)))).status());
        assertEquals(MatchStatus.INSUFFICIENT_DATA,evaluator.evaluate(group(Operator.ANY_CHILD,child),
                Map.of("children",List.of(Map.of("age",7)))).status());
    }

    @Test
    void comparesTwoDateFields() {
        var today = LocalDate.of(2026,11,28);
        assertEquals(MatchStatus.MATCHED, evaluator.evaluate(leaf("today",Operator.FIELD_GTE,"identityCardExpiryDate"),
                Map.of("today",today,"identityCardExpiryDate",today.minusDays(1))).status());
    }

    private Condition leaf(String field, Operator operator, Object value) {
        return new Condition(operator,field,value,List.of(),null);
    }
    private Condition group(Operator operator, Condition... children) {
        return new Condition(operator,null,null,List.of(children),null);
    }
}
