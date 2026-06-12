package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "marks",
       uniqueConstraints = @UniqueConstraint(columnNames = {"student_id","subject_id","exam_type_id","year_id"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Marks extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "mark_id")
    private Long markId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "exam_type_id", nullable = false)
    private ExamType examType;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "class_id", nullable = false)
    private SchoolClass schoolClass;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "year_id", nullable = false)
    private AcademicYear academicYear;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;

    @Column(name = "theory_marks", precision = 6, scale = 2)
    private BigDecimal theoryMarks;

    @Column(name = "practical_marks", precision = 6, scale = 2)
    private BigDecimal practicalMarks;

    @Column(name = "max_marks", nullable = false, precision = 6, scale = 2)
    private BigDecimal maxMarks;

    @Column(name = "grade", length = 5)
    private String grade;

    @Column(name = "remarks", length = 200)
    private String remarks;

    @Column(name = "is_absent", nullable = false)
    @Builder.Default
    private Boolean isAbsent = false;

    /** Computed total — mirrors DB generated column */
    public BigDecimal getTotalMarks() {
        BigDecimal t = theoryMarks    != null ? theoryMarks    : BigDecimal.ZERO;
        BigDecimal p = practicalMarks != null ? practicalMarks : BigDecimal.ZERO;
        return t.add(p);
    }

    /** Auto-compute grade from percentage */
    @PrePersist
    @PreUpdate
    public void computeGrade() {
        if (maxMarks == null || maxMarks.compareTo(BigDecimal.ZERO) == 0) return;
        double pct = getTotalMarks().divide(maxMarks, 4, java.math.RoundingMode.HALF_UP)
                                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        if      (pct >= 90) grade = "A+";
        else if (pct >= 80) grade = "A";
        else if (pct >= 70) grade = "B+";
        else if (pct >= 60) grade = "B";
        else if (pct >= 50) grade = "C";
        else if (pct >= 35) grade = "D";
        else                grade = "F";
    }
}
