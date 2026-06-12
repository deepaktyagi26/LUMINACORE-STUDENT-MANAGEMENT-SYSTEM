package com.sms.dto.request;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UpdateStudentRequest {
    public String fullName;
    public String phone;
    public Long   classId;
    public String bloodGroup;
    public String house;
    public String parentName;
    public String parentPhone;
    public String parentEmail;
    public String emergencyContact;
    public String transportRoute;
    public Boolean isActive;
}
