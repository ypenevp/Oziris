package com.oziris.server.calendar.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "completed_calendar_events")
public class CompletedEvent {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "event_key", nullable = false, length = 64)
    private String eventKey;

    @Column(name = "completed_at", nullable = false)
    private Instant completedAt;
}
