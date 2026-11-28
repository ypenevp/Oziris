package com.oziris.server.datacollection.dto.response;

import com.oziris.server.datacollection.entity.*;
import java.time.Instant;

public record DocumentSummary(Long id, String sourceUrl, SourceCategory category, String title,
                              String contentHash, int version, DocumentStatus status, boolean active,
                              Instant fetchedAt, Instant lastCheckedAt, String error) {}
