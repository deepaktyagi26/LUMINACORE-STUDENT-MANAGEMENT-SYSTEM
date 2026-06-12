package com.sms.repository;

import com.sms.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUserUserId(Long userId);

    @Query("""
        SELECT s FROM Student s JOIN s.user u
        WHERE s.school.schoolId = :sid
          AND s.academicYear.yearId = :yid
          AND (:cid IS NULL OR s.schoolClass.classId = :cid)
          AND (:search IS NULL OR LOWER(u.fullName) LIKE LOWER(CONCAT('%',:search,'%'))
               OR s.rollNumber LIKE CONCAT('%',:search,'%'))
        """)
    Page<Student> searchStudents(@Param("sid") Long schoolId,
                                 @Param("yid") Long yearId,
                                 @Param("cid") Long classId,
                                 @Param("search") String search,
                                 Pageable pageable);

    @Query("SELECT COUNT(s) FROM Student s WHERE s.school.schoolId = :sid AND s.academicYear.yearId = :yid")
    long countBySchoolAndYear(@Param("sid") Long schoolId, @Param("yid") Long yearId);

    boolean existsByAdmissionNumberAndSchoolSchoolId(String admissionNumber, Long schoolId);

    long countBySchoolClassClassIdInAndAcademicYearYearId(java.util.Collection<Long> classIds, Long yearId);

    List<Student> findBySchoolClassClassIdInAndAcademicYearYearId(java.util.Collection<Long> classIds, Long yearId);

    List<Student> findBySchoolClassClassIdAndAcademicYearYearId(Long classId, Long yearId);
}
