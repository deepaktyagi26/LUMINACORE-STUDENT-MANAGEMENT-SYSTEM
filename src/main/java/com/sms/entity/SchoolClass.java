package com.sms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "classes",
       uniqueConstraints = @UniqueConstraint(columnNames = {"school_id","grade","section"}))
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SchoolClass extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "class_id")
    private Long classId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id", nullable = false)
    private School school;

    @Column(name = "grade", nullable = false, length = 10)
    private String grade;

    @Column(name = "section", nullable = false, length = 5)
    private String section;

    @Column(name = "capacity")
    private Integer capacity;

    @Column(name = "room_number", length = 20)
    private String roomNumber;

    public String getDisplayName() {
        return grade + "-" + section;
    }
}
