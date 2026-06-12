package com.sms.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateStudentRequest {
    @NotBlank  public String fullName;
    @NotBlank  @Email public String email;
    public String phone;
    public String gender;
    public LocalDate dateOfBirth;
    public String address;
    @NotNull   public Long classId;
    @NotBlank  public String admissionNumber;
    public LocalDate admissionDate;
    public String bloodGroup;
    public String house;
    public String parentName;
    public String parentPhone;
    public String parentEmail;
    public String emergencyContact;
    public String transportRoute;
    public String password;
}
