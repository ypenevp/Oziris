package com.oziris.server.rule.dto.request;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
public record RejectRuleRequest(@NotBlank @Size(max = 1000) String reason) {}
