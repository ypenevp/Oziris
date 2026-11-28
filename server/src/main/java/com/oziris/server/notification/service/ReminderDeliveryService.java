package com.oziris.server.notification.service;

import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.calendar.service.CalendarService;
import com.oziris.server.email.service.EmailService;
import com.oziris.server.notification.entity.SentReminder;
import com.oziris.server.notification.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;

@Service
public class ReminderDeliveryService {
    private final UserRepository users;
    private final NotificationSettingsRepository settings;
    private final SentReminderRepository sent;
    private final CalendarService calendar;
    private final EmailService email;

    public ReminderDeliveryService(UserRepository users, NotificationSettingsRepository settings,
                                    SentReminderRepository sent, CalendarService calendar, EmailService email) {
        this.users = users;
        this.settings = settings;
        this.sent = sent;
        this.calendar = calendar;
        this.email = email;
    }

    @Transactional
    public void send(Long userId, String eventKey, LocalDate today, LocalDate dueDate) {
        var user = users.findByIdForUpdate(userId).orElse(null);
        var preferences = settings.findById(userId).orElse(null);
        if (user == null || !user.isActive() || !user.isEmailVerf() || preferences == null || !preferences.isEnabled()
                || dueDate.isBefore(today) || dueDate.isAfter(today.plusDays(preferences.getDaysBefore()))
                || sent.existsByUserIdAndEventKey(userId,eventKey)) return;
        var event = calendar.events(userId,dueDate,dueDate).stream().filter(e -> e.id().equals(eventKey)
                && !e.completed() && !e.sourceMayBeStale()).findFirst().orElse(null);
        if (event == null) return;
        email.send(user.getEmail(), "Oziris — напомняне за срок",
                "<p>Имате предстоящ срок на " + dueDate + ".</p><p>Влезте в Oziris и проверете календара си и официалния източник.</p>");
        SentReminder reminder = new SentReminder();
        reminder.setUserId(userId);
        reminder.setEventKey(eventKey);
        reminder.setSentAt(Instant.now());
        sent.saveAndFlush(reminder);
    }
}
