package com.oziris.server.profile.dto.request;

import com.oziris.server.profile.entity.BiologicalSex;
import com.oziris.server.profile.entity.Citizenship;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;

import java.time.LocalDate;

public record ProtectedFieldsRequest(
        @NotNull
        @Past
        LocalDate dateOfBirth,

        @NotNull
        BiologicalSex biologicalSex,

        @NotNull
        Citizenship citizenship
) {
}
