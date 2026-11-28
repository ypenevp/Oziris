package com.oziris.server.rule.entity;

import com.oziris.server.datacollection.entity.GovernmentDocument;
import com.oziris.server.rule.model.RuleType;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity
@Getter
@Setter
@Table(name = "citizen_rules")
public class CitizenRule {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "document_id", nullable = false)
    private GovernmentDocument document;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private RuleType type;

    @Column(name = "title", nullable = false, length = 300)
    private String title;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "definition", nullable = false, columnDefinition = "jsonb")
    private String definition;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 16)
    private RuleStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "validated_by")
    private Long validatedBy;

    @Column(name = "validated_at")
    private Instant validatedAt;

    @Column(name = "auto_validated", nullable = false)
    private boolean autoValidated;

    @Column(name = "rejection_reason", columnDefinition = "text")
    private String rejectionReason;
}
