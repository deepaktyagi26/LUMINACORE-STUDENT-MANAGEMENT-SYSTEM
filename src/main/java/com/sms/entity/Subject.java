package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "subjects")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Subject extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "subject_id")
    private Long subjectId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;

    @Column(name = "name", nullable = false, length = 100)
    private String name;

    @Column(name = "code", length = 20)
    private String code;

    @Enumerated(EnumType.STRING)
    @Column(name = "subject_type", nullable = false, length = 15)
    @Builder.Default
    private SubjectType subjectType = SubjectType.theory;

    @Column(name = "max_theory")
    @Builder.Default
    private Integer maxTheory = 100;

    @Column(name = "max_practical")
    @Builder.Default
    private Integer maxPractical = 0;

    @Column(name = "pass_marks")
    @Builder.Default
    private Integer passMarks = 35;

    public enum SubjectType { theory, practical, both }
}
