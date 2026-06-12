package com.sms.repository;

import com.sms.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    List<Timetable> findBySchoolClassClassIdAndAcademicYearYearIdOrderByDayOfWeekAscPeriodNumberAsc(Long classId, Long yearId);
    List<Timetable> findByTeacherTeacherIdAndAcademicYearYearId(Long teacherId, Long yearId);
    java.util.Optional<Timetable> findBySchoolClassClassIdAndDayOfWeekAndPeriodNumberAndAcademicYearYearId(
            Long classId, Timetable.DayOfWeek dayOfWeek, Integer periodNumber, Long yearId);
}
