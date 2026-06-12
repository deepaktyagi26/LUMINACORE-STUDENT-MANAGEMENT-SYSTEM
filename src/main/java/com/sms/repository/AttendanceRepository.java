package com.sms.repository;

import com.sms.entity.Attendance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends JpaRepository<Attendance, Long> {

    List<Attendance> findByStudentStudentIdAndAttDateBetweenAndSubjectIsNull(
            Long studentId, LocalDate from, LocalDate to);

    Optional<Attendance> findByStudentStudentIdAndAttDateAndSubjectIsNull(
            Long studentId, LocalDate date);

    @Query("SELECT MAX(a.attDate) FROM Attendance a")
    LocalDate findLatestAttendanceDate();

    @Query("SELECT a FROM Attendance a WHERE a.schoolClass.classId = :cid AND a.attDate = :date AND a.subject IS NULL")
    List<Attendance> findByClassAndDate(@Param("cid") Long classId, @Param("date") LocalDate date);

    @Query("""
        SELECT a.status, COUNT(a) FROM Attendance a
        WHERE a.student.studentId = :sid AND a.academicYear.yearId = :yid AND a.subject IS NULL
        GROUP BY a.status
        """)
    List<Object[]> getAttendanceSummary(@Param("sid") Long studentId, @Param("yid") Long yearId);

    @Query("""
        SELECT COUNT(a) FROM Attendance a
        WHERE a.student.studentId = :sid AND a.academicYear.yearId = :yid
          AND a.subject IS NULL AND a.status = :status
        """)
    long countByStudentAndYearAndStatus(@Param("sid") Long studentId,
                                        @Param("yid") Long yearId,
                                        @Param("status") Attendance.AttendanceStatus status);
}
