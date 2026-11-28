package com.oziris.server.eligibility.model;

import java.util.List;
public record ConditionResult(MatchStatus status, List<String> missingFields) {
    public static ConditionResult matched() { return new ConditionResult(MatchStatus.MATCHED, List.of()); }
    public static ConditionResult notMatched() { return new ConditionResult(MatchStatus.NOT_MATCHED, List.of()); }
    public static ConditionResult unknown(String reason) {
        return new ConditionResult(MatchStatus.INSUFFICIENT_DATA, List.of(reason));
    }
}
