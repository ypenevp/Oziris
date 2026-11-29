package com.oziris.server.dataprocessing;

import com.oziris.server.datacollection.entity.*;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.datacollection.service.DocumentService;
import com.oziris.server.dataprocessing.service.*;
import com.oziris.server.rule.entity.*;
import com.oziris.server.rule.model.*;
import com.oziris.server.rule.repository.CitizenRuleRepository;
import com.oziris.server.rule.service.*;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

import java.lang.reflect.Proxy;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.BiFunction;

import static org.junit.jupiter.api.Assertions.*;

class DataProcessingRecoveryTests {
    private static final JsonMapper MAPPER = JsonMapper.builder().build();
    private static final String SOURCE = "Synthetic test text, not a real law. The example describes age criteria and documents.";

    @Test
    void validRulesSurviveInvalidCandidatesAndRetriesDoNotDuplicate() throws Exception {
        Memory storage = new Memory(SOURCE);
        AtomicInteger calls = new AtomicInteger();
        try (FakeOllama ai = new FakeOllama((index, request) -> {
            calls.incrementAndGet();
            if (index == 2) assertTrue(request.path("messages").get(1).path("content").asText().contains("Evidence not found"));
            if (index <= 2) return batch(candidate("First", "E1", "age", "18"), candidate("Invalid", "E999", "age", 18));
            return batch(candidate("First", "E1", "age", 18), candidate("Second", "E1", "age", 21));
        })) {
            DataProcessingService processing = storage.processing(ai.url(), 2500, 1);
            RuleService.SaveResult first = processing.process(1L);
            assertEquals(DocumentStatus.PARTIAL, first.status());
            assertEquals(1, first.inserted());
            assertEquals(1, storage.rows.size());
            assertEquals(RuleStatus.APPROVED, storage.rows.getFirst().getStatus());
            assertTrue(storage.rows.getFirst().isAutoValidated());
            assertEquals(SOURCE, MAPPER.readValue(storage.rows.getFirst().getDefinition(), RuleDefinition.class).evidence());

            RuleService.SaveResult second = processing.process(1L);
            assertEquals(DocumentStatus.PROCESSED, second.status());
            assertEquals(1, second.inserted());
            assertEquals(2, storage.rows.size());
            assertTrue(storage.document.isActive());
            assertEquals(3, calls.get());
            processing.releaseModel();
            assertEquals(1, ai.unloads.get());
        }
    }

    @Test
    void incompleteResponsesAreSubdividedAndInvalidFieldsAreRejected() throws Exception {
        Memory storage = new Memory((SOURCE + " ").repeat(18));
        try (FakeOllama ai = new FakeOllama((index, request) -> {
            if (index == 1) return MAPPER.writeValueAsString(Map.of("done", true, "done_reason", "length",
                    "message", Map.of("content", "{\"rules\":[")));
            return batch(candidate("Valid", "E1", "age", 18), candidate("Unsupported", "E1", "familyIncome", 100));
        })) {
            DataProcessingService processing = storage.processing(ai.url(), 2500, 0);
            RuleService.SaveResult result = processing.process(1L);
            assertEquals(DocumentStatus.PARTIAL, result.status());
            assertEquals(1, result.inserted());
            assertEquals(3, ai.requests.get());
            assertTrue(result.errors().stream().anyMatch(e -> e.contains("Unknown profile field")));
        }
    }

    @Test
    void normalizationDoesNotGuessAmbiguousAmounts() {
        RuleNormalizationService normalization = new RuleNormalizationService();
        RuleValidationService validation = new RuleValidationService();
        RuleDefinition decimal = MAPPER.readValue(MAPPER.writeValueAsString(candidate("Example", SOURCE, "monthlyIncome", "500.25")), RuleDefinition.class);
        assertDoesNotThrow(() -> validation.validate(normalization.normalize(decimal), SOURCE));
        RuleDefinition ambiguous = MAPPER.readValue(MAPPER.writeValueAsString(candidate("Example", SOURCE, "monthlyIncome", "500,25 EUR")), RuleDefinition.class);
        assertThrows(IllegalArgumentException.class, () -> validation.validate(normalization.normalize(ambiguous), SOURCE));
    }

    @Test
    void evidenceIdsAlwaysReferenceOriginalText() {
        String text = (SOURCE + "\n").repeat(15);
        var excerpts = SourceEvidence.excerpts(text);
        assertTrue(excerpts.size() > 1);
        assertTrue(excerpts.values().stream().allMatch(text::contains));
        var schema = new RuleSchemaService().schema(SourceCategory.SOCIAL_ASSISTANCE, excerpts.keySet());
        String json = MAPPER.writeValueAsString(schema);
        assertTrue(json.contains("\"age\""));
        assertTrue(json.contains("\"E1\""));
        assertTrue(json.contains("\"number\""));
        assertFalse(json.contains("\"familyIncome\""));
    }

    @Test
    void invalidFullBatchExplainsDateAndRetriesBeforeSubdivision() throws Exception {
        Memory storage = new Memory((SOURCE + " ").repeat(18));
        try (FakeOllama ai = new FakeOllama((index, request) -> {
            if (index == 1) {
                var invalid = java.util.stream.IntStream.range(0, RuleSchemaService.MAX_RULES)
                        .mapToObj(n -> {
                            var rule = candidate("Invalid " + n, "E1", "age", 18);
                            rule.put("validFrom", "today");
                            return rule;
                        }).toList();
                return MAPPER.writeValueAsString(Map.of("done", true, "done_reason", "stop",
                        "message", Map.of("content", MAPPER.writeValueAsString(Map.of("rules", invalid)))));
            }
            assertTrue(request.path("messages").get(1).path("content").asText()
                    .contains("validFrom: expected yyyy-MM-dd"));
            return batch(candidate("Corrected", "E1", "age", 18));
        })) {
            RuleService.SaveResult result = storage.processing(ai.url(), 2500, 1).process(1L);
            assertEquals(DocumentStatus.PROCESSED, result.status());
            assertEquals(1, result.inserted());
            assertEquals(2, ai.requests.get());
        }
    }

    @Test
    void datesUsePatternAndUnknownValidityCanBeNull() {
        var schema = MAPPER.readTree(MAPPER.writeValueAsString(
                new RuleSchemaService().schema(SourceCategory.ADMINISTRATIVE, List.of("E1"))));
        var fields = schema.path("properties").path("rules").path("items").path("properties");
        var validity = fields.path("validFrom").path("anyOf");
        assertEquals("null", validity.get(0).path("type").asText());
        assertEquals("^[0-9]{4}-[0-9]{2}-[0-9]{2}$", validity.get(1).path("pattern").asText());
        assertEquals("^[0-9]{4}-[0-9]{2}-[0-9]{2}$",
                fields.path("deadlines").path("items").path("properties").path("date")
                        .path("anyOf").get(1).path("pattern").asText());
    }

    @Test
    void dateComparisonTodayBecomesDynamicFieldComparison() {
        RuleNormalizationService normalization = new RuleNormalizationService();
        RuleValidationService validation = new RuleValidationService();
        RuleDefinition source = MAPPER.readValue(MAPPER.writeValueAsString(
                candidate("Example", SOURCE, "identityCardExpiryDate", "today")), RuleDefinition.class);
        RuleDefinition rule = normalization.normalize(source);
        assertEquals(Operator.FIELD_GTE, rule.conditions().operator());
        assertDoesNotThrow(() -> validation.validate(rule, SOURCE));
        var evaluator = new com.oziris.server.eligibility.service.ConditionEvaluator();
        assertEquals(com.oziris.server.eligibility.model.MatchStatus.MATCHED,
                evaluator.evaluate(rule.conditions(), Map.of("identityCardExpiryDate", java.time.LocalDate.of(2027, 1, 5),
                        "today", java.time.LocalDate.of(2027, 1, 5))).status());
        assertEquals(com.oziris.server.eligibility.model.MatchStatus.NOT_MATCHED,
                evaluator.evaluate(rule.conditions(), Map.of("identityCardExpiryDate", java.time.LocalDate.of(2027, 1, 5),
                        "today", java.time.LocalDate.of(2027, 1, 6))).status());
    }

    private static Map<String, Object> candidate(String title, String evidence, String field, Object value) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("type", "RIGHT"); item.put("title", title); item.put("description", "Synthetic example");
        item.put("legalBasis", "Test basis"); item.put("institution", "Test institution");
        Map<String, Object> condition = new HashMap<>();
        condition.put("operator", "GTE"); condition.put("field", field); condition.put("value", value);
        condition.put("rules", List.of()); condition.put("reason", null);
        item.put("conditions", condition); item.put("exceptions", null); item.put("benefit", null);
        item.put("requiredDocuments", List.of()); item.put("deadlines", List.of());
        item.put("validFrom", null); item.put("validTo", null); item.put("missingFields", List.of());
        item.put("evidence", evidence);
        return item;
    }

    @SafeVarargs
    private static String batch(Map<String, Object>... candidates) {
        return MAPPER.writeValueAsString(Map.of("done", true, "done_reason", "stop", "message",
                Map.of("content", MAPPER.writeValueAsString(Map.of("rules", List.of(candidates))))));
    }

    private static final class FakeOllama implements AutoCloseable {
        final AtomicInteger requests = new AtomicInteger(), unloads = new AtomicInteger();
        final HttpServer server;
        FakeOllama(BiFunction<Integer, JsonNode, String> responses) throws Exception {
            server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/api/chat", exchange -> {
                try {
                    JsonNode body = MAPPER.readTree(exchange.getRequestBody().readAllBytes());
                    byte[] bytes = responses.apply(requests.incrementAndGet(), body).getBytes(StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "application/json");
                    exchange.sendResponseHeaders(200, bytes.length);
                    exchange.getResponseBody().write(bytes);
                } finally {
                    exchange.close();
                }
            });
            server.createContext("/api/generate", exchange -> {
                try {
                    assertEquals(0, MAPPER.readTree(exchange.getRequestBody().readAllBytes()).path("keep_alive").asInt());
                    unloads.incrementAndGet();
                    byte[] bytes = "{}".getBytes(StandardCharsets.UTF_8);
                    exchange.getResponseHeaders().set("Content-Type", "application/json");
                    exchange.sendResponseHeaders(200, bytes.length);
                    exchange.getResponseBody().write(bytes);
                } finally {
                    exchange.close();
                }
            });
            server.start();
        }
        String url() { return "http://127.0.0.1:" + server.getAddress().getPort(); }
        public void close() { server.stop(0); }
    }

    private static final class Memory {
        final GovernmentDocument document = new GovernmentDocument();
        final List<CitizenRule> rows = new ArrayList<>();
        final GovernmentDocumentRepository documents;
        final CitizenRuleRepository rules;

        Memory(String source) {
            document.setId(1L); document.setVersion(1); document.setSourceUrl("https://example.invalid/test");
            document.setTitle("Synthetic"); document.setCategory(SourceCategory.SOCIAL_ASSISTANCE);
            document.setStatus(DocumentStatus.NEW); document.setExtractedText(source); document.setFetchedAt(Instant.now());
            documents = (GovernmentDocumentRepository) Proxy.newProxyInstance(getClass().getClassLoader(),
                    new Class<?>[]{GovernmentDocumentRepository.class}, (proxy, method, args) -> switch (method.getName()) {
                        case "findById", "findByIdForUpdate", "findFirstBySourceUrlOrderByVersionDesc" -> Optional.of(document);
                        case "existsBySourceUrlAndActiveTrueAndIdNot" -> false;
                        case "deactivateOtherVersions" -> null;
                        case "saveAndFlush" -> args[0];
                        default -> throw new UnsupportedOperationException(method.getName());
                    });
            rules = (CitizenRuleRepository) Proxy.newProxyInstance(getClass().getClassLoader(),
                    new Class<?>[]{CitizenRuleRepository.class}, (proxy, method, args) -> switch (method.getName()) {
                        case "findByDocumentId" -> List.copyOf(rows);
                        case "save" -> {
                            CitizenRule row = (CitizenRule) args[0];
                            row.setId((long) rows.size() + 1);
                            rows.add(row);
                            yield row;
                        }
                        default -> throw new UnsupportedOperationException(method.getName());
                    });
        }

        DataProcessingService processing(String url, int chunkChars, int retries) {
            RuleValidationService validator = new RuleValidationService();
            OllamaClient client = new OllamaClient(url, "fake-model", 8192, 10, 4096, new RuleSchemaService());
            return new DataProcessingService(new DocumentService(documents), client, validator,
                    new RuleNormalizationService(), new RuleService(rules, documents, validator, true), chunkChars, retries);
        }
    }
}
