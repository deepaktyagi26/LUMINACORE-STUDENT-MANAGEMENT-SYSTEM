package com.sms.service;

import com.sms.dto.request.*;
import com.sms.dto.response.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface PrincipalService {

    // ── Dashboard ──────────────────────────────────────────────────
    PrincipalDashboardResponse getDashboard(Long principalUserId);

    // ── Teacher Management ─────────────────────────────────────────
    Page<TeacherResponse> getAllTeachers(Long schoolId, String search, Pageable pageable);
    TeacherResponse       getTeacher(Long teacherId);
    TeacherResponse       createTeacher(CreateTeacherRequest request, Long schoolId);
    TeacherResponse       updateTeacher(Long teacherId, UpdateTeacherRequest request);
    void                  deleteTeacher(Long teacherId);
    void                  assignTeacher(AssignTeacherRequest request, Long yearId);
    void                  removeTeacherAssignment(Long assignmentId);

    // ── Student Management ─────────────────────────────────────────
    Page<StudentResponse> getAllStudents(Long schoolId, String search, Long classId, Pageable pageable);
    StudentResponse       getStudent(Long studentId);
    StudentResponse       createStudent(CreateStudentRequest request, Long schoolId);
    StudentResponse       updateStudent(Long studentId, UpdateStudentRequest request);
    void                  deleteStudent(Long studentId);

    // ── Class Management ───────────────────────────────────────────
    java.util.List<SchoolClassResponse> getAllClasses(Long schoolId);

    // ── Attendance Reports ─────────────────────────────────────────
    ClassAttendanceReportResponse getClassAttendanceReport(Long classId, String from, String to);

    // ── Performance Reports ────────────────────────────────────────
    PerformanceReportResponse getPerformanceReport(Long schoolId, Long classId, Long yearId);

    // ── Notices ────────────────────────────────────────────────────
    Page<NoticeResponse> getAllNotices(Long schoolId, Pageable pageable);
    NoticeResponse       createNotice(CreateNoticeRequest request, Long principalUserId);
    NoticeResponse       updateNotice(Long noticeId, CreateNoticeRequest request);
    void                 deleteNotice(Long noticeId);
    void                 publishNotice(Long noticeId);

    // ── Timetable ──────────────────────────────────────────────────
    java.util.List<TimeTableResponse> getTimetable(Long classId, Long yearId);
    void assignTimetableSlot(AssignTimetableRequest request, Long principalUserId);

    // ── Subject Management ─────────────────────────────────────────
    java.util.List<SubjectResponse> getAllSubjects(Long schoolId);

    // ── Analytics ──────────────────────────────────────────────────
    PerformanceReportResponse getSchoolAnalytics(Long schoolId, Long yearId);
}
