package com.sms.repository;

import com.sms.entity.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, Long> {

    List<Assignment> findBySchoolClassClassIdAndAcademicYearYearIdAndStatus(
            Long classId, Long yearId, Assignment.AssignmentStatus status);

    List<Assignment> findByTeacherTeacherId(Long teacherId);

    List<Assignment> findByTeacherTeacherIdAndStatus(Long teacherId, Assignment.AssignmentStatus status);

    long countByTeacherTeacherIdAndStatus(Long teacherId, Assignment.AssignmentStatus status);

    @Query("""
        SELECT a FROM Assignment a
        WHERE a.schoolClass.classId = :cid AND a.academicYear.yearId = :yid AND a.dueDate >= :today
        ORDER BY a.dueDate ASC
        """)
    List<Assignment> findUpcoming(@Param("cid") Long classId,
                                  @Param("yid") Long yearId,
                                  @Param("today") LocalDate today);
}
