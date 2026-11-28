package com.oziris.server.profile.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "citizen_profiles")
public class CitizenProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id", nullable = false)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true, updatable = false)
    private Long userId;

    @Column(name = "date_of_birth", nullable = false)
    private LocalDate dateOfBirth;

    @Enumerated(EnumType.STRING)
    @Column(name = "biological_sex", nullable = false, length = 16)
    private BiologicalSex biologicalSex;

    @Enumerated(EnumType.STRING)
    @Column(name = "citizenship", nullable = false, length = 16)
    private Citizenship citizenship;

    @Column(name = "region", length = 100)
    private String region;

    @Enumerated(EnumType.STRING)
    @Column(name = "marital_status", length = 16)
    private MaritalStatus maritalStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "education_level", length = 16)
    private EducationLevel educationLevel;

    @Enumerated(EnumType.STRING)
    @Column(name = "student_status", length = 16)
    private StudentStatus studentStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_status", length = 16)
    private EmploymentStatus employmentStatus;

    @Column(name = "registered_at_labour_office")
    private Boolean registeredAtLabourOffice;

    @Column(name = "health_insured")
    private Boolean healthInsured;

    @Column(name = "disability_percentage")
    private Integer disabilityPercentage;

    @Column(name = "monthly_income", precision = 10, scale = 2)
    private BigDecimal monthlyIncome;

    @Column(name = "is_single_parent")
    private Boolean singleParent;

    @Column(name = "expecting_child")
    private Boolean expectingChild;

    @Column(name = "identity_card_expiry_date")
    private LocalDate identityCardExpiryDate;

    @Column(name = "children_known", nullable = false)
    private boolean childrenKnown;

    @OneToMany(mappedBy = "profile", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<CitizenChild> children = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    public void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    public void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
