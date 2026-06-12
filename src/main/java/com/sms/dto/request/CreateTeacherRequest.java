package com.sms.dto.request;

import com.sms.entity.Teacher;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

// ── Add Teacher ──────────────────────────────────────────────────
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateTeacherRequest {
    @NotBlank  public String fullName;
    @NotBlank  @Email public String email;
    public String phone;
    public String gender;
    public LocalDate dateOfBirth;
    public String address;
    @NotBlank  public String employeeCode;
    public LocalDate joiningDate;
    public String qualification;
    public String specialization;
    public Integer experienceYrs;
    public Teacher.EmploymentType employmentType;
    public BigDecimal salary;
    public String password;
}
