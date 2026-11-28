package com.oziris.server.profile.repository;

import com.oziris.server.profile.entity.Municipality;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MunicipalityRepository extends JpaRepository<Municipality, Long> {
    List<Municipality> findAllByOrderByNameAscOblastAsc();

    List<Municipality> findByNameContainingIgnoreCaseOrderByNameAscOblastAsc(String name);
}
