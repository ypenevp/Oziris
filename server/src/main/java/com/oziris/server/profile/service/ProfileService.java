package com.oziris.server.profile.service;

import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.exception.custom.DuplicateResourceException;
import com.oziris.server.exception.custom.ResourceNotFoundException;
import com.oziris.server.profile.dto.request.CreateProfileRequest;
import com.oziris.server.profile.dto.request.ProtectedFieldsRequest;
import com.oziris.server.profile.dto.request.UpdateProfileRequest;
import com.oziris.server.profile.dto.response.ProfileResponse;
import com.oziris.server.profile.entity.BiologicalSex;
import com.oziris.server.profile.entity.CitizenProfile;
import com.oziris.server.profile.entity.Citizenship;
import com.oziris.server.profile.entity.CitizenChild;
import com.oziris.server.profile.dto.request.ChildRequest;
import com.oziris.server.profile.repository.CitizenProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class ProfileService {

    private final CitizenProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final MunicipalityService municipalityService;

    public ProfileService(
            CitizenProfileRepository profileRepository,
            UserRepository userRepository,
            MunicipalityService municipalityService
    ) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.municipalityService = municipalityService;
    }

    @Transactional
    public ProfileResponse createProfile(Long userId, CreateProfileRequest request) {

        userRepository.findByIdForUpdate(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (profileRepository.existsByUserId(userId)) {
            throw new DuplicateResourceException("Profile already exists");
        }

        CitizenProfile profile = new CitizenProfile();
        profile.setUserId(userId);
        applyProtectedFields(profile, request.dateOfBirth(), request.biologicalSex(), request.citizenship());
        profile.setRegion(municipalityService.validateRegion(request.region()));

        CitizenProfile savedProfile = profileRepository.saveAndFlush(profile);
        return ProfileResponse.from(savedProfile);
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        return ProfileResponse.from(findByUserId(userId));
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, UpdateProfileRequest request) {
        CitizenProfile profile = findByUserId(userId);

        profile.setRegion(municipalityService.validateRegion(request.region()));
        profile.setMaritalStatus(request.maritalStatus());
        profile.setEducationLevel(request.educationLevel());
        profile.setStudentStatus(request.studentStatus());
        profile.setEmploymentStatus(request.employmentStatus());
        profile.setRegisteredAtLabourOffice(request.registeredAtLabourOffice());
        profile.setHealthInsured(request.healthInsured());
        profile.setDisabilityPercentage(request.disabilityPercentage());
        profile.setMonthlyIncome(request.monthlyIncome());
        profile.setSingleParent(request.isSingleParent());
        profile.setExpectingChild(request.expectingChild());
        profile.setIdentityCardExpiryDate(request.identityCardExpiryDate());
        profile.setChildrenKnown(request.children() != null);
        profile.getChildren().clear();
        if (request.children() != null) {
            for (ChildRequest item : request.children()) {
                CitizenChild child = new CitizenChild();
                child.setProfile(profile);
                child.setDateOfBirth(item.dateOfBirth());
                child.setSchoolGrade(item.schoolGrade());
                child.setDisabilityPercentage(item.disabilityPercentage());
                profile.getChildren().add(child);
            }
        }
        profile.setUpdatedAt(java.time.Instant.now());

        return ProfileResponse.from(profileRepository.saveAndFlush(profile));
    }

    @Transactional
    public ProfileResponse correctProtectedFields(Long targetUserId, ProtectedFieldsRequest request) {
        CitizenProfile profile = findByUserId(targetUserId);
        applyProtectedFields(profile, request.dateOfBirth(), request.biologicalSex(), request.citizenship());
        return ProfileResponse.from(profileRepository.saveAndFlush(profile));
    }

    private CitizenProfile findByUserId(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found"));
    }

    private void applyProtectedFields(CitizenProfile profile, LocalDate dateOfBirth, BiologicalSex biologicalSex, Citizenship citizenship) {
        profile.setDateOfBirth(dateOfBirth);
        profile.setBiologicalSex(biologicalSex);
        profile.setCitizenship(citizenship);
    }
}
