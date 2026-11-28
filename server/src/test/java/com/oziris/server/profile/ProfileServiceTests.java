package com.oziris.server.profile;

import com.oziris.server.auth.entity.Role;
import com.oziris.server.auth.entity.User;
import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.exception.custom.DuplicateResourceException;
import com.oziris.server.exception.custom.ResourceNotFoundException;
import com.oziris.server.profile.dto.request.CreateProfileRequest;
import com.oziris.server.profile.dto.request.ChildRequest;
import com.oziris.server.profile.dto.request.ProtectedFieldsRequest;
import com.oziris.server.profile.dto.request.UpdateProfileRequest;
import com.oziris.server.profile.dto.response.MunicipalityResponse;
import com.oziris.server.profile.dto.response.ProfileResponse;
import com.oziris.server.profile.entity.*;
import com.oziris.server.profile.service.MunicipalityService;
import com.oziris.server.profile.service.ProfileService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest(properties = {"app.collection.cron=-", "app.reminders.cron=-", "app.collection.run-on-startup=false", "app.rules.auto-validate=false"})
@Transactional
class ProfileServiceTests {

    @Autowired
    private ProfileService profileService;

    @Autowired
    private MunicipalityService municipalityService;

    @Autowired
    private UserRepository userRepository;

    @PersistenceContext
    private EntityManager entityManager;

    @Test
    void municipalitiesAreSeeded() {
        List<MunicipalityResponse> municipalities = municipalityService.search(null);

        assertEquals(265, municipalities.size());
        assertEquals(265L, municipalities.stream().map(MunicipalityResponse::code).distinct().count());
        assertEquals(28L, municipalities.stream().map(MunicipalityResponse::oblast).distinct().count());
        assertEquals("Айтос", findMunicipality("Айтос", "BGS01").name());
        assertEquals("София (столица)", findMunicipality("Столична", "SOF46").oblast());
    }

    @Test
    void createsProfileWithRegion() {
        Long userId = createUser();
        MunicipalityResponse municipality = findMunicipality("Варна", "VAR06");

        ProfileResponse response = profileService.createProfile(userId, createRequest(municipality.oblast()));

        assertNotNull(response.id());
        assertNotNull(response.updatedAt());
        assertEquals(municipality.oblast(), response.region());

        entityManager.clear();

        assertEquals(municipality.oblast(), profileService.getProfile(userId).region());
    }

    @Test
    void updatesAndClearsRegion() {
        Long userId = createUser();
        MunicipalityResponse varna = findMunicipality("Варна", "VAR06");
        MunicipalityResponse burgas = findMunicipality("Бургас", "BGS04");

        ProfileResponse created = profileService.createProfile(userId, createRequest(null));
        assertNull(created.region());

        ProfileResponse updated = profileService.updateProfile(userId, updateRequest(varna.oblast()));
        assertEquals(varna.oblast(), updated.region());
        assertEquals(Integer.valueOf(2), updated.numberOfChildren());
        assertEquals(1, updated.children().getFirst().schoolGrade());
        assertNull(updated.children().get(1).age());
        assertEquals(new BigDecimal("500.00"), updated.monthlyIncome());
        assertEquals(created.dateOfBirth(), updated.dateOfBirth());
        assertEquals(created.biologicalSex(), updated.biologicalSex());
        assertEquals(created.citizenship(), updated.citizenship());

        entityManager.clear();

        assertEquals(varna.oblast(), profileService.getProfile(userId).region());
        assertEquals(burgas.oblast(), profileService.updateProfile(userId, updateRequest(burgas.oblast())).region());

        entityManager.clear();

        assertEquals(burgas.oblast(), profileService.getProfile(userId).region());
        assertNull(profileService.updateProfile(userId, updateRequest(null)).region());

        entityManager.clear();

        assertNull(profileService.getProfile(userId).region());
    }

    @Test
    void rejectsUnknownRegionOnCreate() {
        Long userId = createUser();

        assertThrows(ResourceNotFoundException.class,
                () -> profileService.createProfile(userId, createRequest("Unknown region")));
    }

    @Test
    void rejectsUnknownRegionOnUpdate() {
        Long userId = createUser();
        MunicipalityResponse municipality = findMunicipality("Варна", "VAR06");

        profileService.createProfile(userId, createRequest(municipality.oblast()));

        assertThrows(ResourceNotFoundException.class,
                () -> profileService.updateProfile(userId, updateRequest("Unknown region")));
    }

    @Test
    void rejectsDuplicateProfile() {
        Long userId = createUser();

        profileService.createProfile(userId, createRequest(null));

        assertThrows(DuplicateResourceException.class,
                () -> profileService.createProfile(userId, createRequest(null)));
    }

    @Test
    void rejectsProfileForUnknownUser() {
        assertThrows(ResourceNotFoundException.class,
                () -> profileService.createProfile(Long.MAX_VALUE, createRequest(null)));
    }

    @Test
    void keepsProfilesSeparate() {
        Long firstUserId = createUser();
        Long secondUserId = createUser();

        ProfileResponse firstProfile = profileService.createProfile(firstUserId, createRequest(null));
        ProfileResponse secondProfile = profileService.createProfile(secondUserId, createRequest(null));

        entityManager.clear();

        assertNotEquals(firstProfile.id(), secondProfile.id());
        assertEquals(firstProfile.id(), profileService.getProfile(firstUserId).id());
        assertEquals(secondProfile.id(), profileService.getProfile(secondUserId).id());
    }

    @Test
    void correctsProtectedFieldsWithoutChangingRegion() {
        Long userId = createUser();
        MunicipalityResponse municipality = findMunicipality("Варна", "VAR06");

        profileService.createProfile(userId, createRequest(municipality.oblast()));

        LocalDate dateOfBirth = LocalDate.now().minusYears(25);
        ProtectedFieldsRequest request = new ProtectedFieldsRequest(dateOfBirth, BiologicalSex.FEMALE, Citizenship.EU);
        ProfileResponse corrected = profileService.correctProtectedFields(userId, request);

        assertEquals(dateOfBirth, corrected.dateOfBirth());
        assertEquals(BiologicalSex.FEMALE, corrected.biologicalSex());
        assertEquals(Citizenship.EU, corrected.citizenship());
        assertEquals(municipality.oblast(), corrected.region());
    }

    private Long createUser() {
        User user = new User();
        user.setFirstName("Test");
        user.setLastName("User");
        user.setEmail(UUID.randomUUID() + "@example.com");
        user.setPassword("test-password");
        user.setRole(Role.USER);

        return userRepository.saveAndFlush(user).getId();
    }

    private MunicipalityResponse findMunicipality(String name, String code) {
        return municipalityService.search(name).stream()
                .filter(municipality -> municipality.code().equals(code))
                .findFirst()
                .orElseThrow();
    }

    private CreateProfileRequest createRequest(String region) {
        return new CreateProfileRequest(LocalDate.now().minusYears(20), BiologicalSex.MALE,
                Citizenship.BULGARIAN, region);
    }

    private UpdateProfileRequest updateRequest(String region) {
        return new UpdateProfileRequest(region, MaritalStatus.SINGLE, EducationLevel.SECONDARY,
                StudentStatus.UNIVERSITY, EmploymentStatus.NOT_WORKING, false, true,
                0, new BigDecimal("500.00"), false, false, LocalDate.now().plusMonths(3),
                List.of(new ChildRequest(LocalDate.now().minusYears(7), 1, null), new ChildRequest(null, null, null)));
    }
}
