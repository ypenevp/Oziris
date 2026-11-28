package com.oziris.server.auth.dto.response;

import com.oziris.server.auth.entity.User;

public record UserDetailsResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        boolean active
) {

    public static  UserDetailsResponse from(User u) {
        return new UserDetailsResponse(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getEmail(),
                u.isActive()
        );
    }
}
