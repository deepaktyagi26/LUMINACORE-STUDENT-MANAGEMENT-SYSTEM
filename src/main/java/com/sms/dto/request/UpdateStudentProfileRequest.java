package com.sms.dto.request;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UpdateStudentProfileRequest {
    public String phone;
    public String address;
    public String parentPhone;
    public String parentEmail;
    public String emergencyContact;
    public String transportRoute;
}
