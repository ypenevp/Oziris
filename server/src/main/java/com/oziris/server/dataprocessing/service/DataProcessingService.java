package com.oziris.server.dataprocessing.service;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.datacollection.service.DocumentService;
import com.oziris.server.datacollection.service.DocumentService.InputDocument;
import com.oziris.server.rule.model.*;
import com.oziris.server.rule.service.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;

import java.util.*;

@Service
public class DataProcessingService {
    private static final Logger log = LoggerFactory.getLogger(DataProcessingService.class);
    private static final int MAX_SPLIT_DEPTH = 2;
    private static final int MIN_SPLIT_CHARS = 650;
    private final DocumentService documents;
    private final OllamaClient ollama;
    private final RuleValidationService validation;
    private final RuleNormalizationService normalization;
    private final RuleService rules;
    private final int chunkSize;
    private final int retries;
    private final JsonMapper mapper = JsonMapper.builder().enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
            .enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS).build();
    private boolean modelUsed;

    public DataProcessingService(DocumentService documents, OllamaClient ollama, RuleValidationService validation,
                                 RuleNormalizationService normalization, RuleService rules,
                                 @Value("${app.ollama.chunk-chars}") int chunkSize,
                                 @Value("${app.ollama.retries}") int retries) {
        this.documents = documents;
        this.ollama = ollama;
        this.validation = validation;
        this.normalization = normalization;
        this.rules = rules;
        this.chunkSize = Math.max(1000, Math.min(10000, chunkSize));
        this.retries = Math.max(0, Math.min(2, retries));
    }

    public RuleService.SaveResult process(Long id) {
        InputDocument document = documents.getInput(id);
        Extraction result = new Extraction();
        List<String> chunks = split(document.text());
        log.info("Processing document {}: {} chars, {} chunks", id, document.text().length(), chunks.size());
        for (int index = 0; index < chunks.size(); index++) {
            if (Thread.currentThread().isInterrupted()) {
                result.errors.add("Processing interrupted before all chunks completed");
                break;
            }
            log.info("Document {}: chunk {}/{}", id, index + 1, chunks.size());
            try {
                extractChunk(document, chunks.get(index), (index + 1) + "/" + chunks.size(), 0, result);
            } catch (RuntimeException ex) {
                // Transport/model-start errors are not fixed by JSON retries. Keep previous valid chunks.
                result.errors.add("Chunk " + (index + 1) + ": " + message(ex));
                log.warn("Document {}: AI request failed; remaining chunks deferred", id, ex);
                break;
            }
        }
        return rules.saveExtraction(id, List.copyOf(result.rules.values()), result.errors);
    }

    private void extractChunk(InputDocument document, String chunk, String label, int depth, Extraction result) {
        String feedback = "";
        int previousCount = 0;
        List<String> errors = new ArrayList<>();
        for (int attempt = 0; attempt <= retries; attempt++) {
            if (Thread.currentThread().isInterrupted()) {
                result.errors.add("Chunk " + label + ": processing interrupted");
                return;
            }
            errors.clear();
            List<String> candidates;
            try {
                modelUsed = true;
                candidates = ollama.extract(document, chunk, feedback);
            } catch (OllamaOutputException ex) {
                if (ex.isIncomplete() && canSplit(chunk, depth)) {
                    splitAndExtract(document, chunk, label, depth, result);
                    return;
                }
                errors.add(message(ex));
                feedback = feedback(errors);
                continue;
            }

            int accepted = 0;
            for (int index = 0; index < candidates.size(); index++) {
                RuleDefinition definition;
                try {
                    definition = normalization.normalize(mapper.readValue(candidates.get(index), RuleDefinition.class));
                    RuleType expected = document.category() == SourceCategory.ADMINISTRATIVE
                            ? RuleType.OBLIGATION : RuleType.RIGHT;
                    if (definition.type() != expected) throw new IllegalArgumentException("Unexpected rule type; expected " + expected);
                    validation.validate(definition, chunk);
                    result.rules.putIfAbsent(rules.identity(definition), definition);
                    accepted++;
                } catch (RuntimeException ex) {
                    String error = "Rule " + (index + 1) + ": " + message(ex);
                    errors.add(error);
                    log.warn("Document {}, chunk {}, attempt {}: {}", document.id(), label, attempt + 1, error);
                }
            }
            // Retry schema/validation failures with feedback before subdividing.
            // Split a full batch only once its rules are valid.
            if (errors.isEmpty() && candidates.size() == RuleSchemaService.MAX_RULES && canSplit(chunk, depth)) {
                splitAndExtract(document, chunk, label, depth, result);
                return;
            }
            if (candidates.size() == RuleSchemaService.MAX_RULES)
                errors.add("Maximum rules per chunk reached; coverage may be incomplete");
            if (accepted < previousCount)
                errors.add("Retry returned fewer valid rules than the previous attempt contained");
            previousCount = Math.max(previousCount, accepted);
            log.info("Document {}, chunk {}, attempt {}: candidates={}, accepted={}, issues={}",
                    document.id(), label, attempt + 1, candidates.size(), accepted, errors.size());
            if (errors.isEmpty()) return;
            feedback = feedback(errors);
        }
        if (!errors.isEmpty()) {
            result.errors.add("Chunk " + label + ": " + feedback(errors));
        }
    }

    private boolean canSplit(String chunk, int depth) {
        return depth < MAX_SPLIT_DEPTH && chunk.length() >= MIN_SPLIT_CHARS * 2;
    }

    private void splitAndExtract(InputDocument document, String chunk, String label, int depth, Extraction result) {
        int middle = chunk.length() / 2;
        int boundary = boundary(chunk, middle, Math.max(1, middle - 200));
        if (boundary <= 0 || boundary >= chunk.length()) boundary = middle;
        int overlap = Math.min(150, boundary / 4);
        log.info("Document {}: subdividing chunk {} ({} chars)", document.id(), label, chunk.length());
        extractChunk(document, chunk.substring(0, Math.min(chunk.length(), boundary + overlap)), label + "a", depth + 1, result);
        extractChunk(document, chunk.substring(Math.max(0, boundary - overlap)), label + "b", depth + 1, result);
    }

    private List<String> split(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(text.length(), start + chunkSize);
            if (end < text.length()) end = boundary(text, end, start + chunkSize * 3 / 4);
            chunks.add(text.substring(start, end));
            if (end == text.length()) break;
            start = Math.max(start + 1, end - 200);
        }
        return chunks;
    }

    private int boundary(String text, int end, int earliest) {
        int line = text.lastIndexOf('\n', end);
        if (line >= earliest) return line;
        int space = text.lastIndexOf(' ', end);
        return space >= earliest ? space : end;
    }

    private String feedback(List<String> errors) {
        String text = String.join("; ", errors);
        return text.substring(0, Math.min(800, text.length()));
    }

    private String message(RuntimeException exception) {
        String text = exception.getMessage();
        if (text == null || text.isBlank()) return exception.getClass().getSimpleName();
        text = text.replaceAll("\\s+", " ");
        return text.substring(0, Math.min(220, text.length()));
    }

    public void releaseModel() {
        if (!modelUsed) return;
        try {
            ollama.unload();
            log.info("Ollama model released after collection job");
        } finally {
            modelUsed = false;
        }
    }

    private static final class Extraction {
        private final Map<String, RuleDefinition> rules = new LinkedHashMap<>();
        private final List<String> errors = new ArrayList<>();
    }
}
