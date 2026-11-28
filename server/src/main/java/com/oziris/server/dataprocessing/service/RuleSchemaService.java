package com.oziris.server.dataprocessing.service;

import com.oziris.server.rule.model.ProfileFields;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class RuleSchemaService {
    public Map<String, Object> schema() {
        Map<String,Object> condition = condition(5);
        Map<String,Object> deadline = object(Map.of(
                "description", type("string"), "type", enumeration("ABSOLUTE","ANNUAL","PROFILE_DATE_OFFSET","TEXT_ONLY"),
                "date", nullable(type("string")), "month", nullable(type("integer")),
                "day", nullable(type("integer")), "field", nullable(type("string")), "offsetDays", nullable(type("integer"))));
        Map<String,Object> rule = object(Map.ofEntries(
                Map.entry("type", enumeration("RIGHT","OBLIGATION")),
                Map.entry("title", type("string")), Map.entry("description", type("string")),
                Map.entry("legalBasis", type("string")), Map.entry("institution", type("string")),
                Map.entry("conditions", condition), Map.entry("exceptions", nullable(condition)),
                Map.entry("benefit", nullable(type("string"))), Map.entry("requiredDocuments", array(type("string"), 40)),
                Map.entry("deadlines", array(deadline, 20)), Map.entry("validFrom", nullable(type("string"))),
                Map.entry("validTo", nullable(type("string"))), Map.entry("missingFields", array(type("string"), 30)),
                Map.entry("evidence", type("string"))));
        return object(Map.of("rules", array(rule, 30)));
    }

    private Map<String,Object> condition(int depth) {
        Map<String,Object> scalar = Map.of("anyOf", List.of(type("string"),type("number"),type("boolean")));
        Map<String,Object> value = Map.of("anyOf", List.of(type("null"),type("string"),type("number"),type("boolean"),array(scalar,50)));
        Map<String,Object> sub = depth == 0 ? Map.of("type","array","items",type("null"),"maxItems",0)
                : array(condition(depth-1),30);
        return object(Map.of("operator", enumeration("AND","OR","NOT","EQ","NE","GT","GTE","LT","LTE","IN","ANY_CHILD","ALL_CHILD","KNOWN","FIELD_GTE","FIELD_LTE","UNKNOWN","TRUE"),
                "field", nullable(type("string")), "value", value, "rules", sub, "reason", nullable(type("string"))));
    }

    private Map<String,Object> object(Map<String,?> properties) {
        return Map.of("type","object","properties",properties,"required",new TreeSet<>(properties.keySet()),"additionalProperties",false);
    }
    private Map<String,Object> type(String type) { return Map.of("type",type); }
    private Map<String,Object> enumeration(String... values) { return Map.of("type","string","enum",List.of(values)); }
    private Map<String,Object> nullable(Map<String,Object> value) { return Map.of("anyOf",List.of(value,type("null"))); }
    private Map<String,Object> array(Map<String,Object> item, int max) { return Map.of("type","array","items",item,"maxItems",max); }
}
