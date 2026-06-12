package com.sms.dto.request;
import com.sms.entity.Teacher;
import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UpdateTeacherRequest {
    public String fullName;
    public String phone;
    public String qualification;
    public String specialization;
    public Integer experienceYrs;
    public Teacher.EmploymentType employmentType;
    public BigDecimal salary;
    public Boolean isActive;
}
