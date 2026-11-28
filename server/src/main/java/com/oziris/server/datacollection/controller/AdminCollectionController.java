package com.oziris.server.datacollection.controller;

import com.oziris.server.datacollection.service.*;
import com.oziris.server.datacollection.service.DataCollectionService.JobStatus;
import com.oziris.server.exception.custom.DuplicateResourceException;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.data.domain.Page;
import com.oziris.server.datacollection.dto.response.DocumentSummary;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/data")
@PreAuthorize("hasRole('ADMIN')")
public class AdminCollectionController {
    private final DataCollectionService collectionService;
    private final DocumentService documentService;

    public AdminCollectionController(DataCollectionService collectionService, DocumentService documentService) {
        this.collectionService = collectionService;
        this.documentService = documentService;
    }

    @PostMapping("/refresh")
    public ResponseEntity<JobStatus> refresh() {
        if (!collectionService.start()) throw new DuplicateResourceException("Collection is already running");
        return ResponseEntity.accepted().body(collectionService.getStatus());
    }

    @GetMapping("/status")
    public ResponseEntity<JobStatus> status() {
        return ResponseEntity.ok(collectionService.getStatus());
    }

    @GetMapping("/documents")
    public ResponseEntity<Page<DocumentSummary>> documents(@RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(documentService.list(page,size));
    }

    @GetMapping("/documents/{id}/original")
    public ResponseEntity<byte[]> original(@PathVariable Long id) {
        return ResponseEntity.ok().contentType(MediaType.APPLICATION_OCTET_STREAM)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=document-" + id + ".bin")
                .body(documentService.original(id));
    }

    @GetMapping("/documents/{id}")
    public ResponseEntity<DocumentService.InputDocument> document(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.getInput(id));
    }
}
