package com.sms.dto.response;

import com.sms.entity.Teacher;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TeacherResponse {
    private Long   teacherId;
    private Long   userId;
    private String fullName;
    private String email;
    private String phone;
    private String gender;
    private String profilePic;
    private String employeeCode;
    private LocalDate joiningDate;
    private String qualification;
    private String specialization;
    private Integer experienceYrs;
    private Teacher.EmploymentType employmentType;
    private BigDecimal salary;
    private boolean isActive;
    private String schoolName;
    // assigned classes/subjects summary
    private List<String> assignedClasses;
}
