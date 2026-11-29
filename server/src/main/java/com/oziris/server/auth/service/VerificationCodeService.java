package com.oziris.server.auth.service;

import com.oziris.server.auth.entity.Code;
import com.oziris.server.auth.entity.User;
import com.oziris.server.auth.entity.VerificationCodePurpose;
import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.auth.repository.VerificationCodeRepository;
import com.oziris.server.email.service.EmailService;
import com.oziris.server.exception.custom.InvalidVerificationCodeException;
import com.oziris.server.exception.custom.VerificationCodeExpiredException;
import com.oziris.server.exception.custom.VerificationResendTooSoonException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class VerificationCodeService {

    private final VerificationCodeRepository codeRepository;
    private final EmailService emailService;
    private final AuthEmailBuilder authEmailBuilder;
    private final UserRepository userRepository;
    private final SecureRandom secureRandom = new SecureRandom();
    private final PasswordEncoder passwordEncoder;

    @Value("${app.email.verification-resend-cooldown-seconds}")
    private long resendCooldownSeconds;

    @Value("${app.email.verification-expiration-minutes}")
    private long expirationMinutes;

    @Value("${app.auth.code.max-attempts:5}")
    private int maxCodeAttempts;

    private record CodeAttempts(Long codeId, int failures) {}

    private final Map<String, CodeAttempts> codeAttempts = new ConcurrentHashMap<>();

    public VerificationCodeService(VerificationCodeRepository codeRepository, PasswordEncoder passwordEncoder, EmailService emailService, AuthEmailBuilder authEmailBuilder, UserRepository userRepository) {
        this.codeRepository = codeRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.authEmailBuilder = authEmailBuilder;
        this.userRepository = userRepository;
    }

    private void createAndSendCode(User user, VerificationCodePurpose purpose) {
        codeRepository.deleteByUserAndPurpose(user, purpose);
        codeRepository.flush(); // ensure the old code is deleted before inserting the new one.

        String rawCode = String.format("%06d", secureRandom.nextInt(1_000_000));

        Code code = new Code();
        code.setUser(user);
        code.setPurpose(purpose);
        code.setCode(passwordEncoder.encode(rawCode));
        code.setExpiresAt(Instant.now().plus(expirationMinutes, ChronoUnit.MINUTES));

        codeRepository.save(code);
        codeAttempts.remove(attemptKey(user, purpose));

        if (purpose == VerificationCodePurpose.EMAIL_VERIFICATION) {
            emailService.send(user.getEmail(), authEmailBuilder.verificationSubject(rawCode), authEmailBuilder.verificationBody(rawCode));
        }

        if(purpose == VerificationCodePurpose.PASSWORD_RESET){
            emailService.send(user.getEmail(), authEmailBuilder.passwordResetSubject(rawCode), authEmailBuilder.passwordResetBody(rawCode));
        }
    }

    @Transactional
    public void createAndSendEmailVerificationCode(User user) {
        createAndSendCode(user, VerificationCodePurpose.EMAIL_VERIFICATION);
    }

    @Transactional
    public void verifyEmailCode(User user, String rawCode) {
        Code code = getValidCode(user, VerificationCodePurpose.EMAIL_VERIFICATION, rawCode);

        user.setEmailVerf(true);
        user.setActive(true);
        codeRepository.delete(code);
    }


    @Transactional
    public void createAndSendPasswordResetCode(User user) {
        checkCooldown(user, VerificationCodePurpose.PASSWORD_RESET);
        createAndSendCode(user, VerificationCodePurpose.PASSWORD_RESET);
    }
    @Transactional
    public void verifyPasswordResetCode(User user, String rawCode) {
        Code code = getValidCode(user, VerificationCodePurpose.PASSWORD_RESET, rawCode);

        codeRepository.delete(code);
    }

    @Transactional
    public void resendEmailVerificationCode(User user) {
        checkCooldown(user, VerificationCodePurpose.EMAIL_VERIFICATION);
        createAndSendEmailVerificationCode(user);
    }

    private void checkCooldown(User user, VerificationCodePurpose purpose) {
        codeRepository.findByUserAndPurpose(user, purpose).ifPresent(existingCode -> {
            Instant nextAllowedTime = existingCode
                    .getCreatedAt()
                    .plusSeconds(resendCooldownSeconds);

            if (nextAllowedTime.isAfter(Instant.now())) {
                long remainingSeconds = Duration.between(Instant.now(), nextAllowedTime).getSeconds();
                throw new VerificationResendTooSoonException("Please wait " + remainingSeconds + " seconds before requesting a new code");
            }
        });
    }

    private Code getValidCode(User user, VerificationCodePurpose purpose, String rawCode) {
        Code code = codeRepository
                .findByUserAndPurpose(user, purpose)
                .orElseThrow(() -> new InvalidVerificationCodeException("Invalid verification code"));

        if (code.getExpiresAt().isBefore(Instant.now())) {
            codeRepository.delete(code);
            throw new VerificationCodeExpiredException("Verification code has expired");
        }

        String key = attemptKey(user, purpose);
        CodeAttempts current = codeAttempts.get(key);
        if (current != null && current.codeId().equals(code.getId()) && current.failures() >= maxCodeAttempts) {
            throw new InvalidVerificationCodeException("Too many wrong codes. Request a new code");
        }

        if (!passwordEncoder.matches(rawCode, code.getCode())) {
            codeAttempts.merge(key, new CodeAttempts(code.getId(), 1), (previous, first) ->
                    previous.codeId().equals(first.codeId()) ? new CodeAttempts(first.codeId(), previous.failures() + 1) : first);
            throw new InvalidVerificationCodeException("Invalid verification code");
        }

        codeAttempts.remove(key);
        return code;
    }

    private String attemptKey(User user, VerificationCodePurpose purpose) {
        return user.getId() + ":" + purpose;
    }
}