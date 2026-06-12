package com.sms.service.impl;

import com.sms.dto.request.*;
import com.sms.dto.response.AuthResponse;
import com.sms.entity.Student;
import com.sms.entity.User;
import com.sms.exception.BadRequestException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.StudentRepository;
import com.sms.repository.UserRepository;
import com.sms.security.JwtUtils;
import com.sms.service.AuthService;
import com.sms.service.EmailService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UserRepository     userRepository;
    private final StudentRepository  studentRepository;
    private final AuthenticationManager authManager;
    private final JwtUtils           jwtUtils;
    private final PasswordEncoder    passwordEncoder;
private final EmailService emailService;

    @Override
    @Transactional
    public AuthResponse login(LoginRequest request) {
        authManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User", 0L));

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        // Look up class info for student role
        String className = null;
        Long classId = null;
        if ("STUDENT".equalsIgnoreCase(user.getRole().name())) {
            Optional<Student> studentOpt = studentRepository.findByUserUserId(user.getUserId());
            if (studentOpt.isPresent() && studentOpt.get().getSchoolClass() != null) {
                className = studentOpt.get().getSchoolClass().getDisplayName();
                classId = studentOpt.get().getSchoolClass().getClassId();
            }
        }

        return AuthResponse.builder()
                .accessToken(jwtUtils.generateToken(user))
                .refreshToken(jwtUtils.generateRefreshToken(user))
                .tokenType("Bearer")
                .userId(user.getUserId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .schoolId(user.getSchool().getSchoolId())
                .className(className)
                .classId(classId)
                .build();
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        String email = jwtUtils.extractUsername(refreshToken);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("Invalid token"));

        if (!jwtUtils.isTokenValid(refreshToken, user))
            throw new BadRequestException("Refresh token expired. Please login again.");

        return AuthResponse.builder()
                .accessToken(jwtUtils.generateToken(user))
                .refreshToken(refreshToken)
                .tokenType("Bearer")
                .userId(user.getUserId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .schoolId(user.getSchool().getSchoolId())
                .build();
    }

    @Override
    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("No account found with email: " + request.getEmail()));

        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetExpires(LocalDateTime.now().plusHours(2));
        userRepository.save(user);

        // Email sending is handled by a separate EmailService bean
      emailService.sendPasswordResetEmail(user.getEmail(), token);
        log.info("Password reset token generated for user: {}", user.getEmail());
    }

    @Override
    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (user.getResetExpires().isBefore(LocalDateTime.now()))
            throw new BadRequestException("Reset token has expired. Please request a new one.");

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setResetToken(null);
        user.setResetExpires(null);
        userRepository.save(user);
    }

    @Override
    @Transactional
    public void changePassword(ChangePasswordRequest request, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash()))
            throw new BadRequestException("Current password is incorrect");

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Override
    public void logout(Long userId) {
        // With stateless JWT, logout is client-side token removal.
        // For server-side invalidation, add a token blacklist here.
        log.info("User {} logged out", userId);
    }
}
