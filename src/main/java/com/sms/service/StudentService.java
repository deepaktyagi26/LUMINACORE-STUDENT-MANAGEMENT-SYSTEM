package com.sms.service;

import com.sms.dto.request.SubmitAssignmentRequest;
import com.sms.dto.request.UpdateStudentProfileRequest;
import com.sms.dto.response.*;
import java.time.LocalDate;
import java.util.List;

public interface StudentService {
    DashboardResponse getDashboard(Long studentUserId);
    StudentProfileResponse getProfile(Long studentUserId);
    StudentProfileResponse updateProfile(Long studentUserId, UpdateStudentProfileRequest request);
    AttendanceSummaryResponse getAttendanceSummary(Long studentUserId);
    List<AttendanceResponse> getAttendanceHistory(Long studentUserId, LocalDate from, LocalDate to);
    List<MarksResponse> getMarks(Long studentUserId);
    List<AssignmentResponse> getAssignments(Long studentUserId);
    AssignmentResponse submitAssignment(Long studentUserId, SubmitAssignmentRequest request);
    List<TimeTableResponse> getTimetable(Long studentUserId);
    List<NoticeResponse> getNotices(Long studentUserId);
}
