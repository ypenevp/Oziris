package com.oziris.server.calendar.service;

import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.calendar.dto.response.CalendarEventResponse;
import com.oziris.server.calendar.entity.CompletedEvent;
import com.oziris.server.calendar.repository.CompletedEventRepository;
import com.oziris.server.eligibility.model.MatchStatus;
import com.oziris.server.eligibility.service.EligibilityService;
import com.oziris.server.exception.custom.ResourceNotFoundException;
import com.oziris.server.profile.service.ProfileService;
import com.oziris.server.rule.model.ProfileFields;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.*;
import java.util.*;

@Service
public class CalendarService {
    private final ProfileService profiles;
    private final EligibilityService eligibility;
    private final DeadlineService deadlines;
    private final CompletedEventRepository completedEvents;
    private final UserRepository users;

    public CalendarService(ProfileService profiles, EligibilityService eligibility, DeadlineService deadlines,
                           CompletedEventRepository completedEvents, UserRepository users) {
        this.profiles = profiles;
        this.eligibility = eligibility;
        this.deadlines = deadlines;
        this.completedEvents = completedEvents;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<CalendarEventResponse> events(Long userId, LocalDate from, LocalDate to) {
        if (from == null || to == null || from.isAfter(to) || to.isAfter(from.plusYears(2)))
            throw new IllegalArgumentException("Invalid calendar date range (maximum two years)");
        LocalDate today = LocalDate.now(EligibilityService.ZONE);
        var profile = profiles.getProfile(userId);
        Set<String> completed = new HashSet<>();
        completedEvents.findByUserId(userId).forEach(event -> completed.add(event.getEventKey()));
        Map<String,CalendarEventResponse> result = new LinkedHashMap<>();
        for (var item : eligibility.evaluate(ProfileFields.from(profile,today), today, false)) {
            if (item.status() != MatchStatus.MATCHED) continue;
            var response = item.rule();
            var rule = response.rule();
            for (var deadline : rule.deadlines()) {
                for (LocalDate date : deadlines.resolve(deadline, profile.identityCardExpiryDate(), from, to)) {
                    if (rule.validFrom() != null && date.isBefore(LocalDate.parse(rule.validFrom()))) continue;
                    if (rule.validTo() != null && date.isAfter(LocalDate.parse(rule.validTo()))) continue;
                    String key = hash(rule.type() + "|" + rule.title().strip().toLowerCase(Locale.ROOT) + "|"
                            + rule.legalBasis().strip().toLowerCase(Locale.ROOT) + "|" + date + "|" + deadline.description().strip());
                    CalendarEventResponse candidate = new CalendarEventResponse(key, response.id(), rule.title(), rule.type(),
                            deadline.description(), date, response.sourceUrl(), completed.contains(key), item.sourceMayBeStale());
                    result.merge(key, candidate, (first, second) -> first.sourceMayBeStale() ? second : first);
                }
            }
        }
        return result.values().stream().sorted(Comparator.comparing(CalendarEventResponse::dueDate)
                .thenComparing(CalendarEventResponse::id)).toList();
    }

    @Transactional
    public CalendarEventResponse complete(Long userId, String key, boolean completed, LocalDate dueDate) {
        users.findByIdForUpdate(userId).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        CalendarEventResponse event = events(userId, dueDate, dueDate).stream()
                .filter(item -> item.id().equals(key)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Calendar event not found"));
        var existing = completedEvents.findByUserIdAndEventKey(userId,key);
        if (completed && existing.isEmpty()) {
            CompletedEvent record = new CompletedEvent();
            record.setUserId(userId);
            record.setEventKey(key);
            record.setCompletedAt(Instant.now());
            completedEvents.save(record);
        } else if (!completed) {
            existing.ifPresent(completedEvents::delete);
        }
        return new CalendarEventResponse(event.id(),event.ruleId(),event.title(),event.type(),event.description(),
                event.dueDate(),event.sourceUrl(),completed,event.sourceMayBeStale());
    }

    private String hash(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) { throw new IllegalStateException(ex); }
    }
}
