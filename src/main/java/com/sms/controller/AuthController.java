package com.sms.controller;

import com.sms.dto.request.*;
import com.sms.dto.response.ApiResponse;
import com.sms.dto.response.AuthResponse;
import com.sms.entity.User;
import com.sms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.sms.service.BlockchainService;
import com.sms.repository.StudentRepository;
import com.sms.entity.Student;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Login, logout, password management")
public class AuthController {

    private final AuthService authService;
    private final BlockchainService blockchainService;
    private final StudentRepository studentRepository;

    @PostMapping("/login")
    @Operation(summary = "Login for Principal / Teacher / Student")
    public ResponseEntity<ApiResponse<AuthResponse>> login(
            @Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/refresh-token")
    @Operation(summary = "Refresh access token using refresh token")
    public ResponseEntity<ApiResponse<AuthResponse>> refreshToken(
            @RequestHeader("X-Refresh-Token") String refreshToken) {
        return ResponseEntity.ok(ApiResponse.ok(authService.refreshToken(refreshToken)));
    }

    @PostMapping("/forgot-password")
    @Operation(summary = "Request password reset email")
    public ResponseEntity<ApiResponse<Void>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request) {
        authService.forgotPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Password reset email sent if account exists", null));
    }

    @PostMapping("/reset-password")
    @Operation(summary = "Reset password using token from email")
    public ResponseEntity<ApiResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request);
        return ResponseEntity.ok(ApiResponse.ok("Password reset successfully", null));
    }

    @PostMapping("/change-password")
    @Operation(summary = "Change password (authenticated users)")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest request,
            @AuthenticationPrincipal User currentUser) {
        authService.changePassword(request, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Password changed successfully", null));
    }

    @PostMapping("/logout")
    @Operation(summary = "Logout (invalidate session)")
    public ResponseEntity<ApiResponse<Void>> logout(
            @AuthenticationPrincipal User currentUser) {
        authService.logout(currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Logged out successfully", null));
    }

    @GetMapping("/certificates/verify")
    @Operation(summary = "Verify student report card hash signature against blockchain")
    public ResponseEntity<ApiResponse<Map<String, Object>>> verifyCertificate(
            @RequestParam String studentId,
            @RequestParam String hash) {
        Map<String, Object> verifyResult = blockchainService.verifyCertificateOnChain(hash);
        
        if (verifyResult == null || verifyResult.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ApiResponse.fail("Hash signature not found on blockchain registry."));
        }

        try {
            Long id = null;
            if (studentId.contains("-")) {
                String suffix = studentId.substring(studentId.lastIndexOf("-") + 1);
                id = Long.parseLong(suffix.replaceAll("^0+", ""));
            } else {
                id = Long.parseLong(studentId.replaceAll("^0+", ""));
            }
            if (id != null) {
                java.util.Optional<Student> studentOpt = studentRepository.findById(id);
                if (studentOpt.isPresent()) {
                    Student student = studentOpt.get();
                    java.util.Map<String, Object> mutableResult = new java.util.HashMap<>(verifyResult);
                    mutableResult.put("studentId", studentId);
                    mutableResult.put("studentName", student.getUser().getFullName());
                    verifyResult = mutableResult;
                }
            }
        } catch (Exception e) {
            // Fallback to simulated defaults if parsing fails
        }
        
        return ResponseEntity.ok(ApiResponse.ok("Certificate signature verified", verifyResult));
    }
}
