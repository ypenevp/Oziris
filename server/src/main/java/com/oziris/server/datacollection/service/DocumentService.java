package com.oziris.server.datacollection.service;

import com.oziris.server.datacollection.entity.*;
import com.oziris.server.datacollection.model.SourceDocument;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.exception.custom.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.data.domain.*;
import com.oziris.server.datacollection.dto.response.DocumentSummary;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;

@Service
public class DocumentService {
    private final GovernmentDocumentRepository repository;

    public DocumentService(GovernmentDocumentRepository repository) { this.repository = repository; }

    @Transactional
    public boolean store(SourceDocument source) {
        String hash = hash(source.text());
        GovernmentDocument previous = repository.findFirstBySourceUrlOrderByVersionDesc(source.url()).orElse(null);
        if (previous != null && previous.getContentHash().equals(hash)) {
            previous.setLastCheckedAt(Instant.now());
            if (previous.getStatus() == DocumentStatus.PROCESSED) previous.setError(null);
            return false;
        }
        GovernmentDocument document = new GovernmentDocument();
        document.setSourceUrl(source.url());
        document.setCategory(source.category());
        document.setTitle(source.title());
        document.setContentType(source.contentType());
        document.setOriginalContent(source.originalContent());
        document.setExtractedText(source.text());
        document.setContentHash(hash);
        document.setVersion(previous == null ? 1 : previous.getVersion() + 1);
        document.setFetchedAt(Instant.now());
        document.setLastCheckedAt(document.getFetchedAt());
        document.setStatus(DocumentStatus.NEW);
        repository.saveAndFlush(document);
        return true;
    }

    @Transactional
    public void markFetchFailure(String url) {
        repository.findFirstBySourceUrlOrderByVersionDesc(url).ifPresent(document -> {
            if (document.getStatus() == DocumentStatus.PROCESSED) document.setError("Latest source fetch failed");
        });
    }

    @Transactional(readOnly = true)
    public InputDocument getInput(Long id) {
        GovernmentDocument document = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Government document not found"));
        return new InputDocument(document.getId(), document.getTitle(), document.getSourceUrl(),
                document.getCategory(), document.getExtractedText(), document.getVersion());
    }

    @Transactional
    public void fail(Long id, String message) {
        repository.findById(id).ifPresent(d -> {
            if (d.getStatus() != DocumentStatus.PROCESSED) {
                if (d.getStatus() != DocumentStatus.PARTIAL) d.setStatus(DocumentStatus.FAILED);
                d.setError(message == null ? "Processing failed" : message.substring(0, Math.min(1000, message.length())));
            }
        });
    }

    @Transactional(readOnly = true)
    public Page<DocumentSummary> list(int page, int size) {
        return repository.summaries(PageRequest.of(Math.max(0,page), Math.max(1,Math.min(100,size)), Sort.by("id").descending()));
    }

    @Transactional(readOnly = true)
    public byte[] original(Long id) {
        return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Document not found"))
                .getOriginalContent();
    }

    private String hash(String text) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(text.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(ex);
        }
    }

    public record InputDocument(Long id, String title, String url, SourceCategory category, String text, int version) {}
}
