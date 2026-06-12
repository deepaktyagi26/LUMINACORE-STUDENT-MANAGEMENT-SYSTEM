package com.sms.dto.response;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class StudentProfileResponse {
    private Long   studentId;
    private Long   userId;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private LocalDate dateOfBirth;
    private String address;
    private String profilePic;
    private String rollNumber;
    private String admissionNumber;
    private LocalDate admissionDate;
    private String bloodGroup;
    private String house;
    private String className;
    private String parentName;
    private String parentPhone;
    private String parentEmail;
    private String emergencyContact;
    private String transportRoute;
    private String academicYear;
    private boolean isActive;
}
