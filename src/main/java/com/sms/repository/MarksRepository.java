package com.sms.repository;

import com.sms.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MarksRepository extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentStudentIdAndAcademicYearYearId(Long studentId, Long yearId);

    Optional<Marks> findByStudentStudentIdAndSubjectSubjectIdAndExamTypeExamTypeIdAndAcademicYearYearId(
            Long studentId, Long subjectId, Long examTypeId, Long yearId);

    @Query("""
        SELECT m FROM Marks m
        WHERE m.schoolClass.classId = :cid AND m.examType.examTypeId = :eid AND m.academicYear.yearId = :yid
        """)
    List<Marks> findByClassAndExamAndYear(@Param("cid") Long classId,
                                          @Param("eid") Long examTypeId,
                                          @Param("yid") Long yearId);

    @Query("""
        SELECT AVG((m.theoryMarks + COALESCE(m.practicalMarks,0)) * 100.0 / m.maxMarks)
        FROM Marks m WHERE m.schoolClass.classId = :cid AND m.academicYear.yearId = :yid
        """)
    Double getClassAveragePercentage(@Param("cid") Long classId, @Param("yid") Long yearId);

    @Query("""
        SELECT m.grade, COUNT(m) FROM Marks m
        WHERE m.academicYear.yearId = :yid
        GROUP BY m.grade
        """)
    List<Object[]> countGradesByYear(@Param("yid") Long yearId);
}
