package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "teachers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Teacher extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "teacher_id")
    private Long teacherId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;

    @Column(name = "employee_code", length = 30)
    private String employeeCode;

    @Column(name = "joining_date")
    private LocalDate joiningDate;

    @Column(name = "qualification", length = 150)
    private String qualification;

    @Column(name = "specialization", length = 100)
    private String specialization;

    @Column(name = "experience_yrs")
    private Integer experienceYrs;

    @Enumerated(EnumType.STRING)
    @Column(name = "employment_type", nullable = false, length = 20)
    @Builder.Default
    private EmploymentType employmentType = EmploymentType.full_time;

    @Column(name = "salary", precision = 10, scale = 2)
    private BigDecimal salary;

    public enum EmploymentType { full_time, part_time, contract }
}
