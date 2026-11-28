package com.oziris.server.rule.controller;

import com.oziris.server.rule.dto.request.RejectRuleRequest;
import com.oziris.server.rule.dto.response.RuleResponse;
import com.oziris.server.rule.entity.RuleStatus;
import com.oziris.server.rule.service.RuleService;
import com.oziris.server.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/rules")
@PreAuthorize("hasRole('ADMIN')")
public class AdminRuleController {
    private final RuleService ruleService;
    public AdminRuleController(RuleService ruleService) { this.ruleService = ruleService; }

    @GetMapping
    public ResponseEntity<Page<RuleResponse>> list(@RequestParam(required = false) RuleStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ruleService.list(status, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RuleResponse> get(@PathVariable Long id) { return ResponseEntity.ok(ruleService.get(id)); }

    @PatchMapping("/{id}/approve")
    public ResponseEntity<RuleResponse> approve(@PathVariable Long id, @CurrentUser Long adminId) {
        return ResponseEntity.ok(ruleService.review(id, adminId, true, null));
    }

    @PatchMapping("/{id}/reject")
    public ResponseEntity<RuleResponse> reject(@PathVariable Long id, @CurrentUser Long adminId,
                                               @Valid @RequestBody RejectRuleRequest request) {
        return ResponseEntity.ok(ruleService.review(id, adminId, false, request.reason()));
    }
}
