package com.oziris.server.profile.dto.response;

import com.oziris.server.profile.entity.Municipality;

public record MunicipalityResponse(
        Long id,
        String code,
        String name,
        String oblast
) {
    public static MunicipalityResponse from(Municipality municipality) {
        return new MunicipalityResponse(
                municipality.getId(),
                municipality.getCode(),
                municipality.getName(),
                municipality.getOblast()
        );
    }
}
