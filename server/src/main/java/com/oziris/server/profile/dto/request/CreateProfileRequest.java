package com.oziris.server.profile.dto.request;

import com.oziris.server.profile.entity.BiologicalSex;
import com.oziris.server.profile.entity.Citizenship;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateProfileRequest(
        @NotNull
        @Past
        LocalDate dateOfBirth,

        @NotNull
        BiologicalSex biologicalSex,

        @NotNull
        Citizenship citizenship,

        @Size(max = 100)
        String region
) {
}
