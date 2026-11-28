package com.oziris.server.dataprocessing.service;

import com.oziris.server.datacollection.service.DocumentService;
import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.rule.model.*;
import com.oziris.server.rule.service.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class DataProcessingService {
    private final DocumentService documents;
    private final OllamaClient ollama;
    private final RuleValidationService validation;
    private final RuleService rules;
    private final int chunkSize;

    public DataProcessingService(DocumentService documents, OllamaClient ollama, RuleValidationService validation,
                                 RuleService rules, @Value("${app.ollama.chunk-chars}") int chunkSize) {
        this.documents = documents;
        this.ollama = ollama;
        this.validation = validation;
        this.rules = rules;
        this.chunkSize = Math.max(2000, Math.min(20000, chunkSize));
    }

    public int process(Long id) {
        var document = documents.getInput(id);
        Set<RuleDefinition> extracted = new LinkedHashSet<>();
        List<String> chunks = split(document.text());
        for (String chunk : chunks) {
            List<RuleDefinition> batch = ollama.extract(document, chunk);
            for (RuleDefinition rule : batch) {
                validation.validate(rule, chunk);
                if (document.category() == SourceCategory.SOCIAL_ASSISTANCE && rule.type() != RuleType.RIGHT) continue;
                if (document.category() == SourceCategory.ADMINISTRATIVE && rule.type() != RuleType.OBLIGATION) continue;
                extracted.add(rule);
            }
        }
        return rules.saveProcessed(id, List.copyOf(extracted));
    }

    private List<String> split(String text) {
        List<String> chunks = new ArrayList<>();
        int start = 0;
        while (start < text.length()) {
            int end = Math.min(text.length(), start + chunkSize);
            if (end < text.length()) {
                int boundary = text.lastIndexOf('\n', end);
                if (boundary > start + chunkSize / 2) end = boundary;
            }
            chunks.add(text.substring(start, end));
            if (end == text.length()) break;
            start = Math.max(start + 1, end - 500);
        }
        return chunks;
    }
}
