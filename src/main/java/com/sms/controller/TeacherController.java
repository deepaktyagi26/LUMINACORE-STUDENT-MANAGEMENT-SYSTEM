package com.sms.controller;

import com.sms.dto.request.*;
import com.sms.dto.response.*;
import com.sms.entity.User;
import com.sms.service.TeacherService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/teacher")
@RequiredArgsConstructor
@PreAuthorize("hasRole('TEACHER')")
@Tag(name = "Teacher", description = "Teacher specific endpoints")
public class TeacherController {

    private final TeacherService teacherService;

    @GetMapping("/dashboard")
    @Operation(summary = "Get teacher dashboard stats, today's schedule and active notices")
    public ResponseEntity<ApiResponse<TeacherDashboardResponse>> getDashboard(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getDashboard(currentUser.getUserId())));
    }

    @GetMapping("/classes")
    @Operation(summary = "Get all classes and subjects assigned to this teacher")
    public ResponseEntity<ApiResponse<List<TeacherClassResponse>>> getAssignedClassesAndSubjects(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getAssignedClassesAndSubjects(currentUser.getUserId())));
    }

    @GetMapping("/classes/{classId}/students")
    @Operation(summary = "Get all students enrolled in a class assigned to this teacher")
    public ResponseEntity<ApiResponse<List<StudentResponse>>> getStudentsByClass(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long classId) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getStudentsByClass(currentUser.getUserId(), classId)));
    }

    @GetMapping("/classes/{classId}/attendance")
    @Operation(summary = "Get class attendance list on a specific date")
    public ResponseEntity<ApiResponse<List<AttendanceResponse>>> getAttendanceByClassAndDate(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long classId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getAttendanceByClassAndDate(currentUser.getUserId(), classId, date)));
    }

    @PostMapping("/attendance")
    @Operation(summary = "Submit or update daily attendance in bulk for a class")
    public ResponseEntity<ApiResponse<Void>> submitAttendance(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody BulkAttendanceRequest request) {
        teacherService.submitAttendance(currentUser.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.ok("Attendance submitted successfully", null));
    }

    @PostMapping("/marks")
    @Operation(summary = "Upload or update marks for students")
    public ResponseEntity<ApiResponse<Void>> submitMarks(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody List<MarkEntryRequest> requests) {
        teacherService.submitMarks(currentUser.getUserId(), requests);
        return ResponseEntity.ok(ApiResponse.ok("Marks uploaded successfully", null));
    }

    @GetMapping("/marks")
    @Operation(summary = "Get marks recorded for a class, subject and exam type")
    public ResponseEntity<ApiResponse<List<MarksResponse>>> getMarksByClassSubjectExam(
            @AuthenticationPrincipal User currentUser,
            @RequestParam Long classId,
            @RequestParam Long subjectId,
            @RequestParam Long examTypeId) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getMarksByClassSubjectExam(
                currentUser.getUserId(), classId, subjectId, examTypeId)));
    }

    @GetMapping("/assignments")
    @Operation(summary = "Get all assignments created by this teacher")
    public ResponseEntity<ApiResponse<List<AssignmentResponse>>> getAssignments(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getAssignments(currentUser.getUserId())));
    }

    @PostMapping("/assignments")
    @Operation(summary = "Create a new assignment")
    public ResponseEntity<ApiResponse<AssignmentResponse>> createAssignment(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody CreateAssignmentRequest request) {
        AssignmentResponse response = teacherService.createAssignment(currentUser.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Assignment created successfully", response));
    }

    @PutMapping("/assignments/{assignmentId}")
    @Operation(summary = "Update an assignment")
    public ResponseEntity<ApiResponse<AssignmentResponse>> updateAssignment(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long assignmentId,
            @Valid @RequestBody CreateAssignmentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Assignment updated successfully",
                teacherService.updateAssignment(currentUser.getUserId(), assignmentId, request)));
    }

    @DeleteMapping("/assignments/{assignmentId}")
    @Operation(summary = "Delete an assignment")
    public ResponseEntity<ApiResponse<Void>> deleteAssignment(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long assignmentId) {
        teacherService.deleteAssignment(currentUser.getUserId(), assignmentId);
        return ResponseEntity.ok(ApiResponse.ok("Assignment deleted successfully", null));
    }

    @GetMapping("/assignments/{assignmentId}/submissions")
    @Operation(summary = "Get all submissions for an assignment")
    public ResponseEntity<ApiResponse<List<AssignmentSubmissionResponse>>> getSubmissions(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long assignmentId) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getSubmissions(currentUser.getUserId(), assignmentId)));
    }

    @PostMapping("/submissions/{submissionId}/grade")
    @Operation(summary = "Grade an assignment submission")
    public ResponseEntity<ApiResponse<Void>> gradeSubmission(
            @AuthenticationPrincipal User currentUser,
            @PathVariable Long submissionId,
            @Valid @RequestBody GradeSubmissionRequest request) {
        teacherService.gradeSubmission(currentUser.getUserId(), submissionId, request);
        return ResponseEntity.ok(ApiResponse.ok("Submission graded successfully", null));
    }

    @GetMapping("/timetable")
    @Operation(summary = "Get the weekly timetable for the teacher")
    public ResponseEntity<ApiResponse<List<TimeTableResponse>>> getTimetable(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getTimetable(currentUser.getUserId())));
    }

    @PostMapping("/notices")
    @Operation(summary = "Send a notice to classes")
    public ResponseEntity<ApiResponse<NoticeResponse>> createNotice(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody CreateNoticeRequest request) {
        NoticeResponse response = teacherService.createNotice(currentUser.getUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Notice published successfully", response));
    }

    @GetMapping("/notices")
    @Operation(summary = "Get all announcements and notices targeted to the teacher")
    public ResponseEntity<ApiResponse<List<NoticeResponse>>> getNotices(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(teacherService.getNotices(currentUser.getUserId())));
    }
}
