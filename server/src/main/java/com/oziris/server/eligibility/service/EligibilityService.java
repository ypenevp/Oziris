package com.oziris.server.eligibility.service;

import com.oziris.server.eligibility.dto.response.EligibilityResult;
import com.oziris.server.eligibility.model.*;
import com.oziris.server.profile.entity.Citizenship;
import com.oziris.server.profile.service.ProfileService;
import com.oziris.server.rule.model.*;
import com.oziris.server.rule.dto.response.RuleResponse;
import com.oziris.server.rule.service.RuleService;
import com.oziris.server.rule.service.RuleValidationService;
import org.springframework.stereotype.Service;
import java.text.Normalizer;
import java.time.*;
import java.util.*;

@Service
public class EligibilityService {
    public static final ZoneId ZONE = ZoneId.of("Europe/Sofia");
    private final ProfileService profiles;
    private final RuleService rules;
    private final ConditionEvaluator evaluator;
    private final RuleValidationService validation;

    public EligibilityService(ProfileService profiles, RuleService rules, ConditionEvaluator evaluator, RuleValidationService validation) {
        this.profiles = profiles;
        this.rules = rules;
        this.evaluator = evaluator;
        this.validation = validation;
    }

    public List<EligibilityResult> forUser(Long userId, boolean includeNotMatched) {
        LocalDate today = LocalDate.now(ZONE);
        return evaluate(ProfileFields.from(profiles.getProfile(userId), today), today, includeNotMatched);
    }

    public List<EligibilityResult> evaluate(Map<String,Object> facts, LocalDate today, boolean includeNotMatched) {
        Object citizenship = facts.get("citizenship");
        if (citizenship != Citizenship.BULGARIAN)
            throw new IllegalArgumentException("The MVP supports Bulgarian citizens residing in Bulgaria");
        return withoutDuplicates(rules.activeApproved().stream()
                .filter(rule -> isEffective(rule.rule(), today) && validation.isPersonal(rule.rule()))
                .map(rule -> evaluateRule(rule, facts))
                .filter(result -> includeNotMatched || result.status() != MatchStatus.NOT_MATCHED)
                .toList());
    }

    private List<EligibilityResult> withoutDuplicates(List<EligibilityResult> results) {
        Map<String, EligibilityResult> best = new LinkedHashMap<>();
        for (EligibilityResult result : results) {
            best.merge(duplicateKey(result.rule().rule()), result,
                    (current, candidate) -> rank(candidate) < rank(current) ? candidate : current);
        }
        return List.copyOf(best.values());
    }

    private int rank(EligibilityResult result) {
        return switch (result.status()) {
            case MATCHED -> 0;
            case INSUFFICIENT_DATA -> 1;
            case NOT_MATCHED -> 2;
        };
    }

    private String duplicateKey(RuleDefinition rule) {
        String title = Normalizer.normalize(rule.title() == null ? "" : rule.title(), Normalizer.Form.NFKC)
                .toLowerCase(Locale.ROOT)
                .replaceAll("[\\p{Punct}„“”«»–—]", " ")
                .replaceAll("\\s+", " ")
                .strip();
        return rule.type() + "|" + title;
    }

    private EligibilityResult evaluateRule(RuleResponse response, Map<String,Object> facts) {
        RuleDefinition rule = response.rule();
        ConditionResult result = evaluator.evaluate(rule.conditions(), facts);
        if (rule.exceptions() != null) {
            result = evaluator.combine(List.of(result, evaluator.invert(evaluator.evaluate(rule.exceptions(), facts))), true);
        }
        if (result.status() != MatchStatus.NOT_MATCHED && !rule.missingFields().isEmpty()) {
            Set<String> missing = new LinkedHashSet<>(result.missingFields());
            for (String field : rule.missingFields()) {
                if (facts.get(field) == null) missing.add(field);
            }
            if (!missing.isEmpty()) result = new ConditionResult(MatchStatus.INSUFFICIENT_DATA, List.copyOf(missing));
        }
        return new EligibilityResult(response, result.status(), result.missingFields(),
                response.sourceMayBeStale() || response.lastCheckedAt().isBefore(Instant.now().minus(Duration.ofHours(48))));
    }

    private boolean isEffective(RuleDefinition rule, LocalDate today) {
        return (rule.validFrom() == null || !today.isBefore(LocalDate.parse(rule.validFrom())))
                && (rule.validTo() == null || !today.isAfter(LocalDate.parse(rule.validTo())));
    }
}
