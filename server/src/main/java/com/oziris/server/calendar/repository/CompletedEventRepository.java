package com.oziris.server.calendar.repository;

import com.oziris.server.calendar.entity.CompletedEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;

public interface CompletedEventRepository extends JpaRepository<CompletedEvent, Long> {
    List<CompletedEvent> findByUserId(Long userId);
    Optional<CompletedEvent> findByUserIdAndEventKey(Long userId, String eventKey);
}
