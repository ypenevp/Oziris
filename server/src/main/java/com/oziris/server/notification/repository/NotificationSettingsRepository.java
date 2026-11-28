package com.oziris.server.notification.repository;

import com.oziris.server.notification.entity.NotificationSettings;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface NotificationSettingsRepository extends JpaRepository<NotificationSettings, Long> {
    List<NotificationSettings> findByEnabledTrue();
}
