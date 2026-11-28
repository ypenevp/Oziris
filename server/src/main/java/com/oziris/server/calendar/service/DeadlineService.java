package com.oziris.server.calendar.service;

import com.oziris.server.rule.model.Deadline;
import java.time.*;
import java.util.*;
import org.springframework.stereotype.Service;

@Service
public class DeadlineService {
    public List<LocalDate> resolve(Deadline deadline, LocalDate expiryDate, LocalDate from, LocalDate to) {
        List<LocalDate> dates = new ArrayList<>();
        switch (deadline.type()) {
            case "ABSOLUTE" -> dates.add(LocalDate.parse(deadline.date()));
            case "ANNUAL" -> {
                for (int year = from.getYear(); year <= to.getYear(); year++) {
                    try { dates.add(LocalDate.of(year, deadline.month(), deadline.day())); }
                    catch (DateTimeException ignored) { }
                }
            }
            case "PROFILE_DATE_OFFSET" -> {
                if (expiryDate != null) dates.add(expiryDate.plusDays(deadline.offsetDays()));
            }
            case "TEXT_ONLY" -> {}
            default -> throw new IllegalArgumentException("Unsupported deadline type");
        }
        return dates.stream().filter(date -> !date.isBefore(from) && !date.isAfter(to)).toList();
    }
}
