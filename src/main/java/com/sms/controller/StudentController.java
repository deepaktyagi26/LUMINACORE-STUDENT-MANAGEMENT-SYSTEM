package com.sms.controller;

import com.sms.dto.request.SubmitAssignmentRequest;
import com.sms.dto.request.UpdateStudentProfileRequest;
import com.sms.dto.response.*;
import com.sms.entity.User;
import com.sms.service.StudentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/student")
@RequiredArgsConstructor
@PreAuthorize("hasRole('STUDENT')")
@Tag(name = "Student", description = "Student specific endpoints")
public class StudentController {

    private final StudentService studentService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get student dashboard stats (GPA, attendance percentage, today's timetable, upcoming assignments, and notices)")
    public ResponseEntity<ApiResponse<DashboardResponse>> getDashboard(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getDashboard(currentUser.getUserId())));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current student profile details")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> getProfile(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getProfile(currentUser.getUserId())));
    }

    @PutMapping("/profile")
    @Operation(summary = "Update personal profile details (limited fields)")
    public ResponseEntity<ApiResponse<StudentProfileResponse>> updateProfile(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody UpdateStudentProfileRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Profile updated successfully",
                studentService.updateProfile(currentUser.getUserId(), request)));
    }

    @GetMapping("/attendance/summary")
    @Operation(summary = "Get overall attendance summary statistics")
    public ResponseEntity<ApiResponse<AttendanceSummaryResponse>> getAttendanceSummary(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getAttendanceSummary(currentUser.getUserId())));
    }

    @GetMapping("/attendance/history")
    @Operation(summary = "Get detailed attendance history list within a date range")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getAttendanceHistory(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getAttendanceHistory(currentUser.getUserId(), from, to)));
    }

    @GetMapping("/marks")
    @Operation(summary = "Get academic marks and results for the current year")
    public ResponseEntity<ApiResponse<List<MarksResponse>>> getMarks(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getMarks(currentUser.getUserId())));
    }

    @GetMapping("/assignments")
    @Operation(summary = "Get class assignments and submission details")
    public ResponseEntity<ApiResponse<List<AssignmentResponse>>> getAssignments(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getAssignments(currentUser.getUserId())));
    }

    @PostMapping("/assignments/{assignmentId}/submit")
    @Operation(summary = "Submit an assignment solution")
    public ResponseEntity<ApiResponse<AssignmentResponse>> submitAssignment(
            @AuthenticationPrincipal User currentUser,@PathVariable Long assignmentId,
            @Valid @RequestBody SubmitAssignmentRequest request) {
                request.setAssignmentId(assignmentId);
        return ResponseEntity.ok(ApiResponse.ok("Assignment submitted successfully",
                studentService.submitAssignment(currentUser.getUserId(), request)));
    }

    @GetMapping("/timetable")
    @Operation(summary = "Get class weekly timetable schedule")
    public ResponseEntity<ApiResponse<List<TimeTableResponse>>> getTimetable(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getTimetable(currentUser.getUserId())));
    }

    @GetMapping("/notices")
    @Operation(summary = "Get all announcements and notices targeted to the student/class")
    public ResponseEntity<ApiResponse<List<NoticeResponse>>> getNotices(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(studentService.getNotices(currentUser.getUserId())));
    }
}
