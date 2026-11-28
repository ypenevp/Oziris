package com.oziris.server.profile.controller;

import com.oziris.server.profile.dto.request.CreateProfileRequest;
import com.oziris.server.profile.dto.request.ProtectedFieldsRequest;
import com.oziris.server.profile.dto.request.UpdateProfileRequest;
import com.oziris.server.profile.dto.response.ProfileResponse;
import com.oziris.server.profile.service.ProfileService;
import com.oziris.server.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/api/v1/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @PostMapping
    public ResponseEntity<ProfileResponse> createProfile(@CurrentUser Long userId, @Valid @RequestBody CreateProfileRequest request) {
        ProfileResponse response = profileService.createProfile(userId, request);
        URI location = URI.create("/api/v1/profile");
        return ResponseEntity.status(HttpStatus.CREATED).location(location).body(response);
    }

    @GetMapping
    public ResponseEntity<ProfileResponse> getProfile(@CurrentUser Long userId) {
        ProfileResponse response = profileService.getProfile(userId);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PutMapping
    public ResponseEntity<ProfileResponse> updateProfile(@CurrentUser Long userId, @Valid @RequestBody UpdateProfileRequest request) {
        ProfileResponse response = profileService.updateProfile(userId, request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }

    @PutMapping("/users/{targetId}/protected-fields")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ProfileResponse> correctProtectedFields(@PathVariable Long targetId, @Valid @RequestBody ProtectedFieldsRequest request) {
        ProfileResponse response = profileService.correctProtectedFields(targetId, request);
        return ResponseEntity.status(HttpStatus.OK).body(response);
    }
}
