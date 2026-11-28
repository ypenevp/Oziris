package com.oziris.server.eligibility.dto.response;

import com.oziris.server.eligibility.model.MatchStatus;
import com.oziris.server.rule.dto.response.RuleResponse;
import java.util.List;
public record EligibilityResult(RuleResponse rule, MatchStatus status, List<String> missingFields,
                                boolean sourceMayBeStale) {
    public String getNotice() {
        return "Информационен резултат от AI-структурирани правила. Проверете официалния източник; компетентната институция определя правото.";
    }
}
