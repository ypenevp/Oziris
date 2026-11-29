package com.oziris.server.datacollection.repository;

import com.oziris.server.datacollection.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.*;
import com.oziris.server.datacollection.dto.response.DocumentSummary;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import java.util.*;

public interface GovernmentDocumentRepository extends JpaRepository<GovernmentDocument, Long> {
    Optional<GovernmentDocument> findFirstBySourceUrlOrderByVersionDesc(String sourceUrl);

    @Query("SELECT d.id FROM GovernmentDocument d WHERE d.version = (SELECT MAX(x.version) FROM GovernmentDocument x WHERE x.sourceUrl = d.sourceUrl) AND d.status <> com.oziris.server.datacollection.entity.DocumentStatus.PROCESSED ORDER BY d.id")
    List<Long> findUnprocessedLatestIds();

    @Query(value = """
            SELECT new com.oziris.server.datacollection.dto.response.DocumentSummary(d.id, d.sourceUrl,
                d.category, d.title, d.contentHash, d.version, d.status, d.active, d.fetchedAt, d.lastCheckedAt, d.error)
            FROM GovernmentDocument d
            """, countQuery = "SELECT COUNT(d) FROM GovernmentDocument d")
    Page<DocumentSummary> summaries(Pageable page);

    boolean existsBySourceUrlAndActiveTrueAndIdNot(String sourceUrl, Long id);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM GovernmentDocument d WHERE d.id = :id")
    Optional<GovernmentDocument> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") Long id);

    @Modifying
    @Query("UPDATE GovernmentDocument d SET d.active = false WHERE d.sourceUrl = :url AND d.active = true AND d.id <> :id")
    void deactivateOtherVersions(@org.springframework.data.repository.query.Param("url") String url,
                                 @org.springframework.data.repository.query.Param("id") Long id);
}
