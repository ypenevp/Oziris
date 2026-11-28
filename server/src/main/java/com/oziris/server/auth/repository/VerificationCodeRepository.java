package com.oziris.server.auth.repository;
import com.oziris.server.auth.entity.Code;
import com.oziris.server.auth.entity.User;
import com.oziris.server.auth.entity.VerificationCodePurpose;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;
public interface VerificationCodeRepository extends JpaRepository<Code,Long> {
        Optional<Code> findByUserAndPurpose(User user, VerificationCodePurpose purpose);
        void deleteByUserAndPurpose(User user, VerificationCodePurpose purpose);
        void deleteAllByExpiresAtBefore(Instant time);
}
