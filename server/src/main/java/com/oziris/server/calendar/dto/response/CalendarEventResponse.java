package com.oziris.server.calendar.dto.response;

import com.oziris.server.rule.model.RuleType;
import java.time.LocalDate;

public record CalendarEventResponse(String id, Long ruleId, String title, RuleType type, String description,
                                    LocalDate dueDate, String sourceUrl, boolean completed, boolean sourceMayBeStale) {}
