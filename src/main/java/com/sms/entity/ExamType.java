package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "exam_types")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExamType extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exam_type_id")
    private Long examTypeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;

    @Column(name = "name", nullable = false, length = 80)
    private String name;

    @Column(name = "weight_percent", precision = 5, scale = 2)
    private BigDecimal weightPercent;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "year_id", nullable = false)
    private AcademicYear academicYear;

    @Enumerated(EnumType.STRING)
    @Column(name = "term", nullable = false, length = 10)
    private Term term;

    @Column(name = "exam_start")
    private LocalDate examStart;

    @Column(name = "exam_end")
    private LocalDate examEnd;

    public enum Term { term1, term2, term3, annual }
}
