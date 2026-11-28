package com.oziris.server.notification.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "sent_reminders")
public class SentReminder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "event_key", length = 64, nullable = false)
    private String eventKey;

    @Column(name = "sent_at", nullable = false)
    private Instant sentAt;
}
