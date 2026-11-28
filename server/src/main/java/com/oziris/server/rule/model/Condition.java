package com.oziris.server.rule.model;
import java.util.List;
public record Condition(Operator operator, String field, Object value, List<Condition> rules, String reason) {}
