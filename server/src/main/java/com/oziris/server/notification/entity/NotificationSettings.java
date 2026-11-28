package com.oziris.server.notification.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name = "notification_settings")
public class NotificationSettings {
    @Id
    @Column(name = "user_id")
    private Long userId;

    @Column(name = "enabled", nullable = false)
    private boolean enabled;

    @Column(name = "days_before", nullable = false)
    private int daysBefore;
}
