package com.oziris.server.rule.service;

import com.oziris.server.datacollection.entity.*;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.exception.custom.*;
import com.oziris.server.rule.dto.response.RuleResponse;
import com.oziris.server.rule.entity.*;
import com.oziris.server.rule.model.RuleDefinition;
import com.oziris.server.rule.repository.CitizenRuleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import java.time.Instant;
import java.util.*;

@Service
public class RuleService {
    private final CitizenRuleRepository ruleRepository;
    private final GovernmentDocumentRepository documentRepository;
    private final RuleValidationService validation;
    private final boolean autoValidate;
    private final JsonMapper mapper = JsonMapper.builder().enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS).build();

    public RuleService(CitizenRuleRepository ruleRepository, GovernmentDocumentRepository documentRepository,
                       RuleValidationService validation, @Value("${app.rules.auto-validate}") boolean autoValidate) {
        this.ruleRepository = ruleRepository;
        this.documentRepository = documentRepository;
        this.validation = validation;
        this.autoValidate = autoValidate;
    }

    @Transactional
    public int saveProcessed(Long documentId, List<RuleDefinition> rules) {
        GovernmentDocument document = documentRepository.findById(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        if (document.getStatus() == DocumentStatus.PROCESSED) return 0;
        if (!documentRepository.findFirstBySourceUrlOrderByVersionDesc(document.getSourceUrl())
                .map(d -> d.getId().equals(documentId)).orElse(false)) return 0;
        if (rules.isEmpty() && ruleRepository.existsByDocumentSourceUrlAndDocumentActiveTrue(document.getSourceUrl()))
            throw new IllegalStateException("Changed document returned no rules; previous version retained");
        for (RuleDefinition definition : rules) {
            validation.validate(definition, document.getExtractedText());
            CitizenRule rule = new CitizenRule();
            rule.setDocument(document);
            rule.setType(definition.type());
            rule.setTitle(definition.title());
            rule.setDefinition(mapper.writeValueAsString(definition));
            rule.setStatus(autoValidate ? RuleStatus.APPROVED : RuleStatus.PENDING);
            rule.setCreatedAt(Instant.now());
            rule.setAutoValidated(autoValidate);
            if (autoValidate) rule.setValidatedAt(Instant.now());
            ruleRepository.save(rule);
        }
        documentRepository.deactivateSource(document.getSourceUrl());
        document.setActive(true);
        document.setStatus(DocumentStatus.PROCESSED);
        document.setError(null);
        documentRepository.saveAndFlush(document);
        return rules.size();
    }

    @Transactional(readOnly = true)
    public Page<RuleResponse> list(RuleStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(0,page), Math.max(1,Math.min(100,size)), Sort.by("id").descending());
        return (status == null ? ruleRepository.findAll(pageable) : ruleRepository.findByStatus(status,pageable))
                .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public RuleResponse get(Long id) {
        return toResponse(ruleRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Rule not found")));
    }

    @Transactional
    public RuleResponse review(Long id, Long adminId, boolean approved, String reason) {
        CitizenRule rule = ruleRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException("Rule not found"));
        boolean reviewable = rule.getStatus() == RuleStatus.PENDING
                || (rule.getStatus() == RuleStatus.APPROVED && rule.isAutoValidated());
        if (!reviewable || !rule.getDocument().isActive())
            throw new DuplicateResourceException("Only pending or auto-approved rules from the current version can be reviewed");
        if (approved) validation.validate(read(rule), rule.getDocument().getExtractedText());
        rule.setStatus(approved ? RuleStatus.APPROVED : RuleStatus.REJECTED);
        rule.setValidatedBy(adminId);
        rule.setValidatedAt(Instant.now());
        rule.setAutoValidated(false);
        rule.setRejectionReason(approved ? null : reason);
        return toResponse(ruleRepository.saveAndFlush(rule));
    }

    @Transactional
    public void autoApprovePending() {
        if (!autoValidate) return;
        for (CitizenRule rule : ruleRepository.findActivePending()) {
            validation.validate(read(rule), rule.getDocument().getExtractedText());
            rule.setStatus(RuleStatus.APPROVED);
            rule.setAutoValidated(true);
            rule.setValidatedAt(Instant.now());
        }
    }

    @Transactional(readOnly = true)
    public List<RuleResponse> activeApproved() {
        return ruleRepository.findActiveApprovedRows().stream()
                .filter(row -> autoValidate || !row.autoValidated())
                .map(row -> new RuleResponse(
                row.id(), mapper.readValue(row.definition(), RuleDefinition.class), row.documentId(),
                row.sourceUrl(), row.sourceTitle(), row.category(), row.sourceVersion(), row.fetchedAt(),
                row.lastCheckedAt(), row.active(), row.sourceMayBeStale(), row.status(), null,
                row.validatedAt(), row.autoValidated(), null)).toList();
    }

    private RuleDefinition read(CitizenRule rule) { return mapper.readValue(rule.getDefinition(), RuleDefinition.class); }
    private RuleResponse toResponse(CitizenRule rule) { return RuleResponse.from(rule, read(rule), rule.getDocument().getError() != null || documentRepository.findFirstBySourceUrlOrderByVersionDesc(rule.getDocument().getSourceUrl())
                .map(d -> d.getVersion() > rule.getDocument().getVersion()).orElse(true)); }
}
