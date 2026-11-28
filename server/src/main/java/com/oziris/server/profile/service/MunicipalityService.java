package com.oziris.server.profile.service;

import com.oziris.server.exception.custom.ResourceNotFoundException;
import com.oziris.server.profile.dto.response.MunicipalityResponse;
import com.oziris.server.profile.entity.Municipality;
import com.oziris.server.profile.repository.MunicipalityRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MunicipalityService {

    private final MunicipalityRepository municipalityRepository;

    public MunicipalityService(MunicipalityRepository municipalityRepository) {
        this.municipalityRepository = municipalityRepository;
    }

    @Transactional(readOnly = true)
    public List<MunicipalityResponse> search(String query) {
        List<Municipality> municipalities = query == null || query.isBlank()
                ? municipalityRepository.findAllByOrderByNameAscOblastAsc()
                : municipalityRepository.findByNameContainingIgnoreCaseOrderByNameAscOblastAsc(query.trim());
        return municipalities.stream().map(MunicipalityResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<String> regions() {
        return municipalityRepository.findRegions();
    }

    @Transactional(readOnly = true)
    public String validateRegion(String region) {
        if (region == null) return null;
        return regions().stream().filter(value -> value.equalsIgnoreCase(region.trim()))
                .findFirst().orElseThrow(() -> new ResourceNotFoundException("Region not found"));
    }

    @Transactional(readOnly = true)
    public Municipality getById(Long id) {
        return municipalityRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Municipality not found"));
    }
}
