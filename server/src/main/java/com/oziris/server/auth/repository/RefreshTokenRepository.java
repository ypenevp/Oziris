package com.oziris.server.auth.repository;

import com.oziris.server.auth.entity.RefreshToken;
import com.oziris.server.auth.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.Optional;

public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {
    Optional<RefreshToken> findByToken(String token);
    Optional<RefreshToken> findByUser(User user);
    void deleteAllByExpiresAtBefore(Instant time);
    void deleteByUser(User user);

}
