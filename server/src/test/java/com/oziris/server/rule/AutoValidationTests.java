package com.oziris.server.rule;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.datacollection.model.SourceDocument;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.datacollection.service.DocumentService;
import com.oziris.server.rule.entity.RuleStatus;
import com.oziris.server.rule.model.*;
import com.oziris.server.rule.service.RuleService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {"app.collection.cron=-","app.reminders.cron=-",
        "app.collection.run-on-startup=false","app.rules.auto-validate=true"})
@Transactional
class AutoValidationTests {
    @Autowired private DocumentService documents;
    @Autowired private GovernmentDocumentRepository repository;
    @Autowired private RuleService rules;

    @Test
    void autoApprovesTechnicallyValidRule() {
        String url = "https://example.invalid/" + UUID.randomUUID();
        String text = "Synthetic text used as evidence for a technical integration test.";
        documents.store(new SourceDocument(url,SourceCategory.SOCIAL_ASSISTANCE,"Test","text/plain",
                text.getBytes(StandardCharsets.UTF_8),text));
        Long id = repository.findFirstBySourceUrlOrderByVersionDesc(url).orElseThrow().getId();
        var rule = new RuleDefinition(RuleType.RIGHT,"Example","Synthetic example","Test basis","Test institution",
                new Condition(Operator.GTE,"age",18,List.of(),null),null,null,List.of(),List.of(),null,null,List.of(),text);
        rules.saveProcessed(id,List.of(rule));
        var approved = rules.activeApproved().stream().filter(r -> r.documentId().equals(id)).findFirst().orElseThrow();
        assertEquals(RuleStatus.APPROVED,approved.status());
        assertTrue(approved.autoValidated());
        assertNotNull(approved.validatedAt());
        assertNull(approved.validatedBy());
    }

    @Test
    void keepsValidRulesOnPartialImportAndDeduplicatesRetry() {
        String url = "https://example.invalid/" + UUID.randomUUID();
        String text = "Synthetic evidence for partial processing integration test only.";
        documents.store(new SourceDocument(url, SourceCategory.SOCIAL_ASSISTANCE, "Test", "text/plain",
                text.getBytes(StandardCharsets.UTF_8), text));
        Long id = repository.findFirstBySourceUrlOrderByVersionDesc(url).orElseThrow().getId();
        var rule = new RuleDefinition(RuleType.RIGHT, "Partial example", "Synthetic example", "Test basis", "Test institution",
                new Condition(Operator.GTE, "age", 18, List.of(), null), null, null, List.of(), List.of(), null, null, List.of(), text);
        var partial = rules.saveExtraction(id, List.of(rule), List.of("Some candidates failed"));
        assertEquals(1, partial.inserted());
        assertEquals(com.oziris.server.datacollection.entity.DocumentStatus.PARTIAL, partial.status());
        assertEquals(1L, rules.activeApproved().stream().filter(r -> r.documentId().equals(id)).count());

        var complete = rules.saveExtraction(id, List.of(rule), List.of());
        assertEquals(0, complete.inserted());
        assertEquals(com.oziris.server.datacollection.entity.DocumentStatus.PROCESSED, complete.status());
        assertEquals(1L, rules.activeApproved().stream().filter(r -> r.documentId().equals(id)).count());
    }
}
