package com.oziris.server.notification.repository;

import com.oziris.server.notification.entity.SentReminder;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SentReminderRepository extends JpaRepository<SentReminder, Long> {
    boolean existsByUserIdAndEventKey(Long userId, String eventKey);
}
