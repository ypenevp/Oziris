package com.oziris.server.notification.service;

import com.oziris.server.calendar.dto.response.CalendarEventResponse;
import com.oziris.server.exception.custom.EmailDeliveryException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.util.HtmlUtils;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

@Component
public class ReminderEmailBuilder {

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("d MMMM yyyy 'г.'", Locale.forLanguageTag("bg-BG"));
    private static final int MAX_TITLE = 120;

    private final String frontendUrl;

    public ReminderEmailBuilder(@Value("${app.frontend.url:http://localhost:5173}") String frontendUrl) {
        this.frontendUrl = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
    }

    public String subject(CalendarEventResponse event) {
        return "Наближава срок: " + shortTitle(event.title()) + " (" + DATE.format(event.dueDate()) + ")";
    }

    public String body(CalendarEventResponse event, LocalDate today) {
        long days = ChronoUnit.DAYS.between(today, event.dueDate());
        String heading = days <= 0 ? "Срокът е днес" : days == 1 ? "Срокът е утре" : "Остават " + days + " дни";
        String description = event.description() == null || event.description().isBlank() ? "" : event.description();
        return loadTemplate()
                .replace("{{HEADING}}", HtmlUtils.htmlEscape(heading))
                .replace("{{TITLE}}", HtmlUtils.htmlEscape(shortTitle(event.title())))
                .replace("{{DUE_DATE}}", HtmlUtils.htmlEscape(DATE.format(event.dueDate())))
                .replace("{{DESCRIPTION}}", HtmlUtils.htmlEscape(description))
                .replace("{{LINK}}", HtmlUtils.htmlEscape(frontendUrl + "/results/" + event.ruleId()));
    }

    private String shortTitle(String title) {
        String value = title == null ? "" : title.strip();
        return value.length() <= MAX_TITLE ? value : value.substring(0, MAX_TITLE - 1).strip() + "…";
    }

    private String loadTemplate() {
        try {
            return new String(new ClassPathResource("templates/deadline-reminder.html").getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new EmailDeliveryException("Unable to load email template", ex);
        }
    }
}
