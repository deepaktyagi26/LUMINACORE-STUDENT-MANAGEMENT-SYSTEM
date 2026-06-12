package com.sms.repository;

import com.sms.entity.ExamType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExamTypeRepository extends JpaRepository<ExamType, Long> {
    List<ExamType> findBySchoolSchoolIdAndAcademicYearYearId(Long schoolId, Long yearId);
}
