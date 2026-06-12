package com.sms.dto.response;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String tokenType;
    private Long   userId;
    private String fullName;
    private String email;
    private String role;
    private Long   schoolId;
    private String className;
    private Long   classId;
}
