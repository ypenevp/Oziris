package com.oziris.server.rule.dto.response;

import com.oziris.server.rule.entity.*;
import com.oziris.server.rule.model.RuleDefinition;
import com.oziris.server.datacollection.entity.SourceCategory;
import java.time.Instant;

public record RuleResponse(Long id, RuleDefinition rule, Long documentId, String sourceUrl,
                           String sourceTitle, SourceCategory category, int sourceVersion,
                           Instant fetchedAt, Instant lastCheckedAt, boolean active, boolean sourceMayBeStale,
                           RuleStatus status, Long validatedBy, Instant validatedAt,
                           boolean autoValidated, String rejectionReason) {
    public static RuleResponse from(CitizenRule r, RuleDefinition definition, boolean stale) {
        var d = r.getDocument();
        return new RuleResponse(r.getId(), definition, d.getId(), d.getSourceUrl(), d.getTitle(),
                d.getCategory(), d.getVersion(), d.getFetchedAt(), d.getLastCheckedAt(), d.isActive(), stale,
                r.getStatus(), r.getValidatedBy(), r.getValidatedAt(), r.isAutoValidated(), r.getRejectionReason());
    }
}
