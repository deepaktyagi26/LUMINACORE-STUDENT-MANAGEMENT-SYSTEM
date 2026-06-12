package com.sms.service;

import com.sms.dto.request.*;
import com.sms.dto.response.*;
import java.time.LocalDate;
import java.util.List;

public interface TeacherService {
    TeacherDashboardResponse getDashboard(Long teacherUserId);
    List<TeacherClassResponse> getAssignedClassesAndSubjects(Long teacherUserId);
    List<StudentResponse> getStudentsByClass(Long teacherUserId, Long classId);
    List<AttendanceResponse> getAttendanceByClassAndDate(Long teacherUserId, Long classId, LocalDate date);
    void submitAttendance(Long teacherUserId, BulkAttendanceRequest request);
    void submitMarks(Long teacherUserId, List<MarkEntryRequest> requests);
    List<MarksResponse> getMarksByClassSubjectExam(Long teacherUserId, Long classId, Long subjectId, Long examTypeId);
    List<AssignmentResponse> getAssignments(Long teacherUserId);
    AssignmentResponse createAssignment(Long teacherUserId, CreateAssignmentRequest request);
    AssignmentResponse updateAssignment(Long teacherUserId, Long assignmentId, CreateAssignmentRequest request);
    void deleteAssignment(Long teacherUserId, Long assignmentId);
    List<AssignmentSubmissionResponse> getSubmissions(Long teacherUserId, Long assignmentId);
    void gradeSubmission(Long teacherUserId, Long submissionId, GradeSubmissionRequest request);
    List<TimeTableResponse> getTimetable(Long teacherUserId);
    NoticeResponse createNotice(Long teacherUserId, CreateNoticeRequest request);
    List<NoticeResponse> getNotices(Long teacherUserId);
}
