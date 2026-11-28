package com.oziris.server.rule;

import com.oziris.server.auth.entity.*;
import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.datacollection.entity.*;
import com.oziris.server.datacollection.model.SourceDocument;
import com.oziris.server.datacollection.service.DocumentService;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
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
        "app.collection.run-on-startup=false","app.rules.auto-validate=false"})
@Transactional
class RuleServiceTests {
    @Autowired private DocumentService documents;
    @Autowired private GovernmentDocumentRepository documentRepository;
    @Autowired private RuleService rules;
    @Autowired private UserRepository users;

    @Test
    void importsVersionsAndOnlyPublishesApprovedRules() {
        String url = "https://example.invalid/" + UUID.randomUUID();
        String text = "Synthetic source for a test. This statement is not an actual law.";
        assertTrue(documents.store(source(url,text)));
        assertFalse(documents.store(source(url,text)));
        Long docId = documentRepository.findFirstBySourceUrlOrderByVersionDesc(url).orElseThrow().getId();
        assertEquals(1,rules.saveProcessed(docId,List.of(rule(text))));
        var pending = rules.list(RuleStatus.PENDING,0,100).stream().filter(r -> r.documentId().equals(docId)).findFirst().orElseThrow();
        assertFalse(rules.activeApproved().stream().anyMatch(r -> r.id().equals(pending.id())));

        User admin = new User();
        admin.setFirstName("Test"); admin.setLastName("Admin");
        admin.setEmail(UUID.randomUUID()+"@example.com"); admin.setPassword("test"); admin.setRole(Role.ADMIN);
        Long adminId = users.saveAndFlush(admin).getId();
        var reviewed = rules.review(pending.id(),adminId,true,null);
        assertEquals(RuleStatus.APPROVED,reviewed.status());
        assertEquals(adminId,reviewed.validatedBy());
        assertFalse(reviewed.autoValidated());
        assertTrue(rules.activeApproved().stream().anyMatch(r -> r.id().equals(reviewed.id())));

        String changed = text + " Updated synthetic text.";
        assertTrue(documents.store(source(url,changed)));
        assertTrue(rules.activeApproved().stream().filter(r -> r.id().equals(reviewed.id()))
                .findFirst().orElseThrow().sourceMayBeStale());
        Long newId = documentRepository.findFirstBySourceUrlOrderByVersionDesc(url).orElseThrow().getId();
        rules.saveProcessed(newId,List.of(rule(changed)));
        assertFalse(rules.activeApproved().stream().anyMatch(r -> r.id().equals(reviewed.id())));
    }

    private SourceDocument source(String url,String text) {
        return new SourceDocument(url,SourceCategory.SOCIAL_ASSISTANCE,"Synthetic test","text/plain",
                text.getBytes(StandardCharsets.UTF_8),text);
    }

    private RuleDefinition rule(String text) {
        return new RuleDefinition(RuleType.RIGHT,"Test right","Synthetic example","Test basis","Test institution",
                new Condition(Operator.GTE,"age",18,List.of(),null),null,null,List.of(),List.of(),null,null,List.of(),text);
    }
}
