package com.oziris.server.datacollection.service;

import com.oziris.server.datacollection.entity.SourceCategory;
import com.oziris.server.datacollection.entity.DocumentStatus;
import com.oziris.server.datacollection.repository.GovernmentDocumentRepository;
import com.oziris.server.dataprocessing.service.DataProcessingService;
import com.oziris.server.rule.service.RuleService;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;

@Service
public class DataCollectionService {
    private static final Logger log = LoggerFactory.getLogger(DataCollectionService.class);
    private static final String ASP_CATALOG = "https://asp.government.bg/bg/administrativni-uslugi-glavni/administrativni-uslugi/";
    private static final String ASP_LEGISLATION = "https://asp.government.bg/bg/za-agentsiyata/zakonodatelstvo/";
    private final GovernmentSourceClient client;
    private final DocumentService documents;
    private final GovernmentDocumentRepository repository;
    private final DataProcessingService processing;
    private final List<String> socialUrls;
    private final List<String> administrativeUrls;
    private final int maxDiscovered;
    private final boolean runOnStartup;
    private final boolean discoverSources;
    private final RuleService rules;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private volatile JobStatus status = new JobStatus("IDLE", null, null, 0, 0, 0, 0, List.of());

    public DataCollectionService(GovernmentSourceClient client, DocumentService documents,
                                 GovernmentDocumentRepository repository, DataProcessingService processing, RuleService rules,
                                 @Value("${app.sources.social-urls}") List<String> socialUrls,
                                 @Value("${app.sources.administrative-urls}") List<String> administrativeUrls,
                                 @Value("${app.sources.max-discovered}") int maxDiscovered,
                                 @Value("${app.collection.run-on-startup}") boolean runOnStartup,
                                 @Value("${app.sources.discover}") boolean discoverSources) {
        this.client = client;
        this.documents = documents;
        this.repository = repository;
        this.processing = processing;
        this.rules = rules;
        this.runOnStartup = runOnStartup;
        this.discoverSources = discoverSources;
        this.socialUrls = socialUrls;
        this.administrativeUrls = administrativeUrls;
        this.maxDiscovered = Math.max(1, Math.min(maxDiscovered, 200));
    }

    @EventListener(ApplicationReadyEvent.class)
    public void startIfConfigured() { if (runOnStartup) start(); }

    @Scheduled(cron = "${app.collection.cron}", zone = "Europe/Sofia")
    public void scheduledRefresh() { start(); }

    public synchronized boolean start() {
        if ("RUNNING".equals(status.state())) return false;
        status = new JobStatus("RUNNING", Instant.now(), null, 0, 0, 0, 0, List.of());
        executor.submit(this::refresh);
        return true;
    }

    public JobStatus getStatus() { return status; }

    @PreDestroy
    public void stop() { executor.shutdownNow(); }

    private void refresh() {
        Instant started = status.startedAt();
        List<String> errors = new ArrayList<>();
        int fetched = 0, changed = 0, processed = 0, generated = 0;
        try {
            rules.autoApprovePending();
            client.startRun();
            Map<String, SourceCategory> targets = new LinkedHashMap<>();
            administrativeUrls.stream().map(String::trim).filter(s -> !s.isEmpty()).forEach(url -> targets.put(url, SourceCategory.ADMINISTRATIVE));
            socialUrls.stream().map(String::trim).filter(s -> !s.isEmpty()).forEach(url -> targets.put(url, SourceCategory.SOCIAL_ASSISTANCE));
            if (discoverSources) {
                discover(targets, ASP_CATALOG, false, errors);
                discover(targets, ASP_LEGISLATION, true, errors);
            }
            for (var entry : targets.entrySet()) {
                if (Thread.currentThread().isInterrupted()) break;
                try {
                    if (documents.store(client.fetch(entry.getKey(), entry.getValue()))) changed++;
                    fetched++;
                } catch (Exception ex) {
                    documents.markFetchFailure(entry.getKey());
                    recordError(errors, "Collection: " + entry.getKey(), ex);
                }
                status = new JobStatus("RUNNING", started, null, fetched, changed, processed, generated, List.copyOf(errors));
            }
            for (Long id : repository.findUnprocessedLatestIds()) {
                if (Thread.currentThread().isInterrupted()) break;
                try {
                    var result = processing.process(id);
                    generated += result.inserted();
                    if (result.status() == DocumentStatus.PROCESSED) processed++;
                    if (result.status() != DocumentStatus.PROCESSED)
                        errors.add("Document " + id + ": " + result.status() + " (" + result.errors().size() + " issues)");
                    log.info("Document {}: status={}, new rules={}, issues={}", id, result.status(), result.inserted(), result.errors().size());
                } catch (Exception ex) {
                    documents.fail(id, ex.getMessage() == null ? ex.getClass().getSimpleName() : ex.getMessage());
                    recordError(errors, "Processing document " + id, ex);
                }
                status = new JobStatus("RUNNING", started, null, fetched, changed, processed, generated, List.copyOf(errors));
            }
        } catch (Exception ex) {
            recordError(errors, "Refresh", ex);
        } finally {
            boolean interrupted = Thread.interrupted();
            try {
                processing.releaseModel();
            } catch (Exception ex) {
                recordError(errors, "Ollama model release (idle timeout remains in effect)", ex);
            } finally {
                if (interrupted) Thread.currentThread().interrupt();
            }
            if (interrupted) errors.add("Collection interrupted");
            status = new JobStatus(errors.isEmpty() ? "SUCCESS" : "COMPLETED_WITH_ERRORS", started, Instant.now(),
                    fetched, changed, processed, generated, List.copyOf(errors));
            log.info("Government data refresh: {}", status);
        }
    }

    private void discover(Map<String, SourceCategory> targets, String url, boolean legislation, List<String> errors) {
        try {
            client.discover(url, legislation).stream().limit(maxDiscovered)
                    .forEach(target -> targets.putIfAbsent(target, SourceCategory.SOCIAL_ASSISTANCE));
        } catch (Exception ex) {
            recordError(errors, "Discovery: " + url, ex);
        }
    }

    private void recordError(List<String> errors, String context, Exception exception) {
        String message = context + " (" + exception.getClass().getSimpleName() + ")";
        errors.add(message);
        log.warn(message, exception);
    }

    public record JobStatus(String state, Instant startedAt, Instant finishedAt, int fetched, int changed,
                            int processed, int generatedRules, List<String> errors) {}
}
