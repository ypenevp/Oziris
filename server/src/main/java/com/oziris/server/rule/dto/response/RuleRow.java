package com.oziris.server.rule.dto.response;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.rule.entity.RuleStatus;
import java.time.Instant;

public record RuleRow(Long id, String definition, Long documentId, String sourceUrl, String sourceTitle,
                      SourceCategory category, int sourceVersion, Instant fetchedAt, Instant lastCheckedAt,
                      boolean active, boolean sourceMayBeStale, RuleStatus status, Long validatedBy,
                      Instant validatedAt, boolean autoValidated, String rejectionReason) {}
