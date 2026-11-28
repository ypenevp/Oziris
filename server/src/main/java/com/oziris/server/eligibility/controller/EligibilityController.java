package com.oziris.server.eligibility.controller;

import com.oziris.server.eligibility.dto.response.EligibilityResult;
import com.oziris.server.eligibility.service.EligibilityService;
import com.oziris.server.security.CurrentUser;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/eligibility")
public class EligibilityController {
    private final EligibilityService eligibilityService;
    public EligibilityController(EligibilityService eligibilityService) { this.eligibilityService = eligibilityService; }

    @GetMapping
    public ResponseEntity<List<EligibilityResult>> get(@CurrentUser Long userId,
            @RequestParam(defaultValue = "false") boolean includeNotMatched) {
        return ResponseEntity.ok(eligibilityService.forUser(userId, includeNotMatched));
    }
}
