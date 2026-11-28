package com.oziris.server.simulation.controller;

import com.oziris.server.eligibility.dto.response.EligibilityResult;
import com.oziris.server.simulation.dto.request.SimulationRequest;
import com.oziris.server.simulation.service.SimulationService;
import com.oziris.server.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/v1/simulation")
public class SimulationController {
    private final SimulationService simulationService;
    public SimulationController(SimulationService simulationService) { this.simulationService = simulationService; }

    @PostMapping
    public ResponseEntity<List<EligibilityResult>> simulate(@CurrentUser Long userId,
            @Valid @RequestBody SimulationRequest request) {
        return ResponseEntity.ok(simulationService.simulate(userId, request));
    }
}
