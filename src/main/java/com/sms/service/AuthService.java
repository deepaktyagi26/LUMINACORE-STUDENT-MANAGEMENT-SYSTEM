package com.sms.service;

import com.sms.dto.request.*;
import com.sms.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse  login(LoginRequest request);
    AuthResponse  refreshToken(String refreshToken);
    void          forgotPassword(ForgotPasswordRequest request);
    void          resetPassword(ResetPasswordRequest request);
    void          changePassword(ChangePasswordRequest request, Long userId);
    void          logout(Long userId);
}
