package com.oziris.server.profile.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter
@Setter
@Table(name = "citizen_children")
public class CitizenChild {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "profile_id", nullable = false)
    private CitizenProfile profile;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(name = "school_grade")
    private Integer schoolGrade;

    @Column(name = "disability_percentage")
    private Integer disabilityPercentage;
}
