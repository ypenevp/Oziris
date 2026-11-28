package com.oziris.server.rule;

import com.oziris.server.rule.model.*;
import com.oziris.server.rule.service.RuleValidationService;
import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class RuleValidationServiceTests {
    private final RuleValidationService validation = new RuleValidationService();

    @Test
    void rejectsUnsupportedProfileFieldsAndWrongTypes() {
        assertThrows(IllegalArgumentException.class, () -> validation.validateCondition(
                new Condition(Operator.GTE,"familyIncome",100,List.of(),null),false,0));
        assertThrows(IllegalArgumentException.class, () -> validation.validateCondition(
                new Condition(Operator.GTE,"age","18",List.of(),null),false,0));
        assertThrows(IllegalArgumentException.class, () -> validation.validateCondition(
                new Condition(Operator.EQ,"employmentStatus","INVALID",List.of(),null),false,0));
    }

    @Test
    void acceptsExplicitUnknown() {
        assertDoesNotThrow(() -> validation.validateCondition(
                new Condition(Operator.UNKNOWN,null,null,List.of(),"Household income is unavailable"),false,0));
    }

    @Test
    void rejectsEvidenceNotContainedInSource() {
        var rule = new RuleDefinition(RuleType.RIGHT,"Example","Synthetic example","Test basis","Test institution",
                new Condition(Operator.TRUE,null,null,List.of(),null),null,null,List.of(),List.of(),null,null,List.of(),
                "This quotation does not appear in the source.");
        assertThrows(IllegalArgumentException.class, () -> validation.validate(rule,"This is a different source document entirely."));
    }
}
