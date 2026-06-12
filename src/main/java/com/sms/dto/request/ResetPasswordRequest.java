package com.sms.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class ResetPasswordRequest {
    @NotBlank public String token;
    @NotBlank @Size(min=6) public String newPassword;
}
