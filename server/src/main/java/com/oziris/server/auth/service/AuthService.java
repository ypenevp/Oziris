package com.oziris.server.auth.service;

import com.oziris.server.auth.dto.request.*;
import com.oziris.server.auth.dto.response.AuthResponse;
import com.oziris.server.auth.dto.response.UserDetailsResponse;
import com.oziris.server.auth.entity.RefreshToken;
import com.oziris.server.auth.entity.Role;
import com.oziris.server.auth.entity.User;
import com.oziris.server.auth.repository.UserRepository;
import com.oziris.server.exception.custom.*;
import com.oziris.server.security.JwtUtil;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshTokenService;
    private final VerificationCodeService verificationCodeService;
    private final LoginAttemptService loginAttemptService;

    public AuthService(UserRepository userRepository,  PasswordEncoder passwordEncoder,  JwtUtil jwtUtil,  RefreshTokenService refreshTokenService, VerificationCodeService verificationCodeService, LoginAttemptService loginAttemptService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.refreshTokenService = refreshTokenService;
        this.verificationCodeService = verificationCodeService;
        this.loginAttemptService = loginAttemptService;
    }

    @Transactional
    public void registerUser(RegisterRequest request) {

        if (userRepository.findByEmail(request.email()).isPresent()) {
            throw new DuplicateResourceException("Email already exists");
        }

        String hashedPassword = passwordEncoder.encode(request.password());

        User user = new User();
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setEmail(request.email());
        user.setPassword(hashedPassword);
        user.setRole(Role.USER);

        User savedUser = userRepository.save(user);

        verificationCodeService.createAndSendEmailVerificationCode(savedUser);
    }

    @Transactional
    public void verifyEmail(VerifyEmailRequest request) {

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerf()) {
            throw new InvalidVerificationCodeException("Email is already verified");
        }

        verificationCodeService.verifyEmailCode(user, request.code());
    }

    @Transactional
    public AuthResponse loginUser(LoginRequest request) {

        loginAttemptService.checkAllowed(request.email());

        User user = userRepository.findByEmail(request.email()).orElse(null);

        if (user == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            loginAttemptService.recordFailure(request.email());
            throw new InvalidCredentialsException("Invalid email or password");
        }

        loginAttemptService.recordSuccess(request.email());

        if (!user.isEmailVerf()) {
            throw new EmailNotVerifiedException("Email is not verified");
        }

        if (!user.isActive()) {
            throw new InactiveUserException("User account is inactive");
        }

        String accessToken = jwtUtil.generateToken(user.getId(), user.getRole().name());

        RefreshToken refreshToken = refreshTokenService.create(user);

        return new AuthResponse(accessToken, refreshToken.getToken());
    }

    @Transactional
    public AuthResponse refresh(String refreshToken) {
        Long userId = refreshTokenService.validate(refreshToken);

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!user.isActive()) {
            throw new InactiveUserException("User account is inactive");
        }

        String newAccessToken = jwtUtil.generateToken(user.getId(), user.getRole().name());
        RefreshToken newRefreshToken = refreshTokenService.create(user);

        return new AuthResponse(newAccessToken, newRefreshToken.getToken());
    }

    @Transactional
    public void resendVerificationCode(ResendVerificationCodeRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.isEmailVerf()) {
            throw new InvalidVerificationCodeException("Email is already verified");
        }

        verificationCodeService.resendEmailVerificationCode(user);
    }

    @Transactional
    public void requestPasswordReset(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("Invalid email"));

        verificationCodeService.createAndSendPasswordResetCode(user);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        if (!request.newPassword().equals(request.confirmPassword())) {
            throw new InvalidCredentialsException("Passwords do not match");
        }

        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        verificationCodeService.verifyPasswordResetCode(user, request.code());

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
        refreshTokenService.deleteByUser(user);
    }

    @Transactional
    public void logoutUser(String refreshToken) {
        refreshTokenService.deleteToken(refreshToken);
    }

    @Transactional(readOnly = true)
    public UserDetailsResponse getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return UserDetailsResponse.from(user);
    }

    @Transactional(readOnly = true)
    public Page<UserDetailsResponse> getAllUsers(Pageable pageable) {
        return userRepository.findAll(pageable).map(UserDetailsResponse::from);
    }

    @Transactional
    public void stopUserAccount(Long targetId) {
        User targetUser = userRepository.findById(targetId)
                .orElseThrow(() -> new ResourceNotFoundException("This account does not exist"));

        targetUser.setActive(false);
        refreshTokenService.deleteByUser(targetUser);
    }

}
