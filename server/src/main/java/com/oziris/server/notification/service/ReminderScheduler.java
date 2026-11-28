package com.oziris.server.notification.service;

import com.oziris.server.calendar.service.CalendarService;
import com.oziris.server.eligibility.service.EligibilityService;
import com.oziris.server.notification.repository.NotificationSettingsRepository;
import org.slf4j.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.LocalDate;

@Service
public class ReminderScheduler {
    private static final Logger log = LoggerFactory.getLogger(ReminderScheduler.class);
    private final NotificationSettingsRepository settings;
    private final CalendarService calendar;
    private final ReminderDeliveryService delivery;
    private final boolean enabled;

    public ReminderScheduler(NotificationSettingsRepository settings, CalendarService calendar,
                             ReminderDeliveryService delivery, @Value("${app.reminders.enabled}") boolean enabled) {
        this.settings = settings;
        this.calendar = calendar;
        this.delivery = delivery;
        this.enabled = enabled;
    }

    @Scheduled(cron = "${app.reminders.cron}", zone = "Europe/Sofia")
    public void remind() {
        if (!enabled) return;
        LocalDate today = LocalDate.now(EligibilityService.ZONE);
        for (var preference : settings.findByEnabledTrue()) {
            try {
                for (var event : calendar.events(preference.getUserId(),today,today.plusDays(preference.getDaysBefore()))) {
                    if (event.completed() || event.sourceMayBeStale()) continue;
                    try {
                        delivery.send(preference.getUserId(),event.id(),today,event.dueDate());
                    } catch (Exception ex) {
                        log.warn("Unable to send reminder for event {}",event.id(),ex);
                    }
                }
            } catch (Exception ex) {
                log.warn("Unable to evaluate reminders for user {}",preference.getUserId(),ex);
            }
        }
    }
}
