package com.oziris.server.rule.service;

import com.oziris.server.datacollection.entity.*;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.exception.custom.*;
import com.oziris.server.rule.dto.response.RuleResponse;
import com.oziris.server.rule.entity.*;
import com.oziris.server.rule.model.*;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.DateTimeException;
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
        return saveExtraction(documentId, rules, List.of()).inserted();
    }

    @Transactional
    public SaveResult saveExtraction(Long documentId, List<RuleDefinition> candidates, List<String> processingErrors) {
        GovernmentDocument document = documentRepository.findByIdForUpdate(documentId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found"));
        if (document.getStatus() == DocumentStatus.PROCESSED)
            return new SaveResult(0, DocumentStatus.PROCESSED, List.of());
        if (!documentRepository.findFirstBySourceUrlOrderByVersionDesc(document.getSourceUrl())
                .map(d -> d.getId().equals(documentId)).orElse(false))
            return new SaveResult(0, document.getStatus(), List.of("Document version is no longer current"));

        Set<String> known = new HashSet<>();
        for (CitizenRule existing : ruleRepository.findByDocumentId(documentId)) {
            known.add(identity(read(existing)));
        }
        List<String> errors = new ArrayList<>(processingErrors);
        int inserted = 0;
        for (RuleDefinition definition : candidates) {
            try {
                validation.validate(definition, document.getExtractedText());
                RuleType expected = document.getCategory() == SourceCategory.ADMINISTRATIVE
                        ? RuleType.OBLIGATION : RuleType.RIGHT;
                if (definition.type() != expected) throw new IllegalArgumentException("Wrong rule type for source");
            } catch (IllegalArgumentException | DateTimeException ex) {
                errors.add("Rule failed final validation: " + ex.getMessage());
                continue;
            }
            if (!known.add(identity(definition))) continue;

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
            inserted++;
        }

        boolean hasOlderActive = documentRepository.existsBySourceUrlAndActiveTrueAndIdNot(document.getSourceUrl(), documentId);
        if (known.isEmpty() && hasOlderActive)
            errors.add("Changed document returned no valid rules; previous version retained");
        if (document.getStatus() == DocumentStatus.PARTIAL && candidates.isEmpty() && !known.isEmpty())
            errors.add("Retry returned no rules; existing partial rules retained");
        DocumentStatus next = errors.isEmpty() ? DocumentStatus.PROCESSED
                : known.isEmpty() ? DocumentStatus.FAILED : DocumentStatus.PARTIAL;
        // A partial new version is saved but does not replace an existing active snapshot.
        // On the first import, valid partial rules are visible with a source warning.
        if (next == DocumentStatus.PROCESSED || (next == DocumentStatus.PARTIAL && !hasOlderActive)) {
            documentRepository.deactivateOtherVersions(document.getSourceUrl(), documentId);
            document.setActive(true);
        }
        document.setStatus(next);
        String details = errors.isEmpty() ? null : String.join("; ", errors);
        document.setError(details == null ? null : details.substring(0, Math.min(1000, details.length())));
        documentRepository.saveAndFlush(document);
        return new SaveResult(inserted, next, List.copyOf(errors));
    }

    // Stable identity within the same source version. Do not overwrite human decisions on retry.
    public String identity(RuleDefinition rule) {
        return mapper.writeValueAsString(Arrays.asList(rule.type(), text(rule.title()), text(rule.legalBasis()),
                conditionIdentity(rule.conditions()), conditionIdentity(rule.exceptions()), text(rule.benefit()),
                rule.deadlines(), rule.validFrom(), rule.validTo(), rule.missingFields()));
    }

    private Object conditionIdentity(Condition condition) {
        if (condition == null) return null;
        List<String> nested = condition.rules() == null ? List.of() : condition.rules().stream()
                .map(c -> mapper.writeValueAsString(conditionIdentity(c))).toList();
        if (condition.operator() == Operator.AND || condition.operator() == Operator.OR)
            nested = nested.stream().sorted().toList();
        return Arrays.asList(condition.operator(), condition.field(), valueIdentity(condition.value()), nested,
                text(condition.reason()));
    }

    private Object valueIdentity(Object value) {
        if (value instanceof Number number) return new BigDecimal(number.toString()).stripTrailingZeros();
        if (value instanceof List<?> list) return list.stream().map(this::valueIdentity).toList();
        return value;
    }

    private String text(String value) {
        return value == null ? null : Normalizer.normalize(value, Normalizer.Form.NFC)
                .replaceAll("(?U)\\s+", " ").strip().toLowerCase(Locale.ROOT);
    }

    public record SaveResult(int inserted, DocumentStatus status, List<String> errors) {}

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
