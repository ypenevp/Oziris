package com.oziris.server.rule.repository;

import com.oziris.server.rule.entity.*;
import com.oziris.server.rule.dto.response.RuleRow;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import java.util.*;

public interface CitizenRuleRepository extends JpaRepository<CitizenRule, Long> {
    @Query("""
            SELECT new com.oziris.server.rule.dto.response.RuleRow(r.id, r.definition, d.id, d.sourceUrl,
                d.title, d.category, d.version, d.fetchedAt, d.lastCheckedAt, d.active,
                CASE WHEN d.error IS NOT NULL OR EXISTS (SELECT x.id FROM GovernmentDocument x
                    WHERE x.sourceUrl = d.sourceUrl AND x.version > d.version) THEN true ELSE false END,
                r.status, r.validatedBy, r.validatedAt, r.autoValidated, r.rejectionReason)
            FROM CitizenRule r JOIN r.document d
            WHERE d.active = true AND r.status = com.oziris.server.rule.entity.RuleStatus.APPROVED ORDER BY r.id
            """)
    List<RuleRow> findActiveApprovedRows();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM CitizenRule r JOIN FETCH r.document d WHERE d.active = true AND r.status = com.oziris.server.rule.entity.RuleStatus.PENDING")
    List<CitizenRule> findActivePending();

    List<CitizenRule> findByDocumentId(Long documentId);

    boolean existsByDocumentSourceUrlAndDocumentActiveTrue(String sourceUrl);

    Page<CitizenRule> findByStatus(RuleStatus status, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM CitizenRule r WHERE r.id = :id")
    Optional<CitizenRule> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") Long id);
}
