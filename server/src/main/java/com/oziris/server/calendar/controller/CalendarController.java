package com.oziris.server.calendar.controller;

import com.oziris.server.calendar.dto.request.CompleteEventRequest;
import com.oziris.server.calendar.dto.response.CalendarEventResponse;
import com.oziris.server.calendar.service.CalendarService;
import com.oziris.server.eligibility.service.EligibilityService;
import com.oziris.server.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/calendar")
public class CalendarController {
    private final CalendarService calendarService;
    public CalendarController(CalendarService calendarService) { this.calendarService = calendarService; }

    @GetMapping
    public ResponseEntity<List<CalendarEventResponse>> events(@CurrentUser Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        LocalDate today = LocalDate.now(EligibilityService.ZONE);
        return ResponseEntity.ok(calendarService.events(userId, from == null ? today.minusDays(30) : from,
                to == null ? today.plusYears(1) : to));
    }

    @PatchMapping("/{key}")
    public ResponseEntity<CalendarEventResponse> complete(@CurrentUser Long userId, @PathVariable String key,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dueDate,
            @Valid @RequestBody CompleteEventRequest request) {
        return ResponseEntity.ok(calendarService.complete(userId, key, request.completed(), dueDate));
    }
}
