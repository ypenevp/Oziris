package com.oziris.server.profile.controller;

import com.oziris.server.profile.dto.response.MunicipalityResponse;
import com.oziris.server.profile.service.MunicipalityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/municipalities")
public class MunicipalityController {

    private final MunicipalityService municipalityService;

    public MunicipalityController(MunicipalityService municipalityService) {
        this.municipalityService = municipalityService;
    }

    @GetMapping("/regions")
    public ResponseEntity<List<String>> regions() {
        return ResponseEntity.ok(municipalityService.regions());
    }

    @GetMapping
    public ResponseEntity<List<MunicipalityResponse>> search(
            @RequestParam(required = false) String query
    ) {
        return ResponseEntity.ok(municipalityService.search(query));
    }
}
