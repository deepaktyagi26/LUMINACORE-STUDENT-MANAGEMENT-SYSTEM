package com.sms.controller;

import com.sms.dto.request.*;
import com.sms.dto.response.*;
import com.sms.entity.User;
import com.sms.service.PrincipalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import com.sms.service.BlockchainService;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/principal")
@RequiredArgsConstructor
@PreAuthorize("hasRole('PRINCIPAL')")
@Tag(name = "Principal", description = "Principal admin endpoints")
public class PrincipalController {

    private final PrincipalService principalService;
    private final BlockchainService blockchainService;

    // ═══════════════════════════════════════════════════════════
    //  DASHBOARD
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/dashboard")
    @Operation(summary = "Get principal dashboard with stats and charts")
    public ResponseEntity<ApiResponse<PrincipalDashboardResponse>> getDashboard(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getDashboard(currentUser.getUserId())));
    }

    // ═══════════════════════════════════════════════════════════
    //  TEACHER MANAGEMENT
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/teachers")
    @Operation(summary = "Get all teachers with optional search and pagination")
    public ResponseEntity<ApiResponse<Page<TeacherResponse>>> getAllTeachers(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "fullName") String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy));
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getAllTeachers(
                        currentUser.getSchool().getSchoolId(), search, pageable)));
    }

    @GetMapping("/teachers/{teacherId}")
    @Operation(summary = "Get single teacher by ID")
    public ResponseEntity<ApiResponse<TeacherResponse>> getTeacher(
            @PathVariable Long teacherId) {
        return ResponseEntity.ok(ApiResponse.ok(principalService.getTeacher(teacherId)));
    }

    @PostMapping("/teachers")
    @Operation(summary = "Add a new teacher")
    public ResponseEntity<ApiResponse<TeacherResponse>> createTeacher(
            @Valid @RequestBody CreateTeacherRequest request,
            @AuthenticationPrincipal User currentUser) {
        TeacherResponse response = principalService.createTeacher(
                request, currentUser.getSchool().getSchoolId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Teacher added successfully", response));
    }

    @PutMapping("/teachers/{teacherId}")
    @Operation(summary = "Update teacher details")
    public ResponseEntity<ApiResponse<TeacherResponse>> updateTeacher(
            @PathVariable Long teacherId,
            @RequestBody UpdateTeacherRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Teacher updated",
                principalService.updateTeacher(teacherId, request)));
    }

    @DeleteMapping("/teachers/{teacherId}")
    @Operation(summary = "Delete (deactivate) a teacher")
    public ResponseEntity<ApiResponse<Void>> deleteTeacher(
            @PathVariable Long teacherId) {
        principalService.deleteTeacher(teacherId);
        return ResponseEntity.ok(ApiResponse.ok("Teacher deleted successfully", null));
    }

    @PostMapping("/teachers/assign")
    @Operation(summary = "Assign teacher to a class and subject")
    public ResponseEntity<ApiResponse<Void>> assignTeacher(
            @Valid @RequestBody AssignTeacherRequest request,
            @AuthenticationPrincipal User currentUser) {
        // use current year
        principalService.assignTeacher(request, null);
        return ResponseEntity.ok(ApiResponse.ok("Teacher assigned successfully", null));
    }

    @DeleteMapping("/teachers/assign/{assignmentId}")
    @Operation(summary = "Remove teacher assignment from class")
    public ResponseEntity<ApiResponse<Void>> removeAssignment(
            @PathVariable Long assignmentId) {
        principalService.removeTeacherAssignment(assignmentId);
        return ResponseEntity.ok(ApiResponse.ok("Assignment removed", null));
    }

    // ═══════════════════════════════════════════════════════════
    //  STUDENT MANAGEMENT
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/students")
    @Operation(summary = "Get all students with search, class filter and pagination")
    public ResponseEntity<ApiResponse<Page<StudentResponse>>> getAllStudents(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long classId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getAllStudents(
                        currentUser.getSchool().getSchoolId(), search, classId, pageable)));
    }

    @GetMapping("/students/{studentId}")
    @Operation(summary = "Get single student by ID")
    public ResponseEntity<ApiResponse<StudentResponse>> getStudent(
            @PathVariable Long studentId) {
        return ResponseEntity.ok(ApiResponse.ok(principalService.getStudent(studentId)));
    }

    @PostMapping("/students")
    @Operation(summary = "Enroll a new student")
    public ResponseEntity<ApiResponse<StudentResponse>> createStudent(
            @Valid @RequestBody CreateStudentRequest request,
            @AuthenticationPrincipal User currentUser) {
        StudentResponse response = principalService.createStudent(
                request, currentUser.getSchool().getSchoolId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Student enrolled successfully", response));
    }

    @PutMapping("/students/{studentId}")
    @Operation(summary = "Update student record")
    public ResponseEntity<ApiResponse<StudentResponse>> updateStudent(
            @PathVariable Long studentId,
            @RequestBody UpdateStudentRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Student updated",
                principalService.updateStudent(studentId, request)));
    }

    @DeleteMapping("/students/{studentId}")
    @Operation(summary = "Delete (deactivate) a student")
    public ResponseEntity<ApiResponse<Void>> deleteStudent(
            @PathVariable Long studentId) {
        principalService.deleteStudent(studentId);
        return ResponseEntity.ok(ApiResponse.ok("Student removed successfully", null));
    }

    @GetMapping("/classes")
    @Operation(summary = "Get all classes for the school")
    public ResponseEntity<ApiResponse<List<SchoolClassResponse>>> getAllClasses(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getAllClasses(currentUser.getSchool().getSchoolId())));
    }

    // ═══════════════════════════════════════════════════════════
    //  ATTENDANCE REPORT
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/attendance/{classId}")
    @Operation(summary = "Get attendance report for a class")
    public ResponseEntity<ApiResponse<ClassAttendanceReportResponse>> getAttendanceReport(
            @PathVariable Long classId,
            @RequestParam(required = false)
            @Parameter(description = "Start date yyyy-MM-dd") String from,
            @RequestParam(required = false)
            @Parameter(description = "End date yyyy-MM-dd")   String to) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getClassAttendanceReport(classId, from, to)));
    }

    // ═══════════════════════════════════════════════════════════
    //  PERFORMANCE REPORT
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/performance")
    @Operation(summary = "Get performance report – school-wide or per class")
    public ResponseEntity<ApiResponse<PerformanceReportResponse>> getPerformance(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) Long classId,
            @RequestParam(required = false) Long yearId) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getPerformanceReport(
                        currentUser.getSchool().getSchoolId(), classId, yearId)));
    }

    // ═══════════════════════════════════════════════════════════
    //  NOTICES
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/notices")
    @Operation(summary = "List all notices")
    public ResponseEntity<ApiResponse<Page<NoticeResponse>>> getAllNotices(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getAllNotices(currentUser.getSchool().getSchoolId(), pageable)));
    }

    @PostMapping("/notices")
    @Operation(summary = "Create a new notice / announcement")
    public ResponseEntity<ApiResponse<NoticeResponse>> createNotice(
            @Valid @RequestBody CreateNoticeRequest request,
            @AuthenticationPrincipal User currentUser) {
        NoticeResponse response = principalService.createNotice(request, currentUser.getUserId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Notice created", response));
    }

    @PutMapping("/notices/{noticeId}")
    @Operation(summary = "Update notice content")
    public ResponseEntity<ApiResponse<NoticeResponse>> updateNotice(
            @PathVariable Long noticeId,
            @RequestBody CreateNoticeRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Notice updated",
                principalService.updateNotice(noticeId, request)));
    }

    @PatchMapping("/notices/{noticeId}/publish")
    @Operation(summary = "Publish a draft notice")
    public ResponseEntity<ApiResponse<Void>> publishNotice(
            @PathVariable Long noticeId) {
        principalService.publishNotice(noticeId);
        return ResponseEntity.ok(ApiResponse.ok("Notice published", null));
    }

    @DeleteMapping("/notices/{noticeId}")
    @Operation(summary = "Delete a notice")
    public ResponseEntity<ApiResponse<Void>> deleteNotice(
            @PathVariable Long noticeId) {
        principalService.deleteNotice(noticeId);
        return ResponseEntity.ok(ApiResponse.ok("Notice deleted", null));
    }

    // ═══════════════════════════════════════════════════════════
    //  TIMETABLE
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/timetable/{classId}")
    @Operation(summary = "View timetable for a class")
    public ResponseEntity<ApiResponse<List<TimeTableResponse>>> getTimetable(
            @PathVariable Long classId,
            @RequestParam Long yearId) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getTimetable(classId, yearId)));
    }

    @PostMapping("/timetable")
    @Operation(summary = "Assign or update a timetable slot")
    public ResponseEntity<ApiResponse<Void>> assignTimetableSlot(
            @Valid @RequestBody AssignTimetableRequest request,
            @AuthenticationPrincipal User currentUser) {
        principalService.assignTimetableSlot(request, currentUser.getUserId());
        return ResponseEntity.ok(ApiResponse.ok("Timetable slot assigned successfully", null));
    }

    @GetMapping("/subjects")
    @Operation(summary = "Get all subjects for the school")
    public ResponseEntity<ApiResponse<List<SubjectResponse>>> getAllSubjects(
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getAllSubjects(currentUser.getSchool().getSchoolId())));
    }

    // ═══════════════════════════════════════════════════════════
    //  ANALYTICS
    // ═══════════════════════════════════════════════════════════

    @GetMapping("/analytics")
    @Operation(summary = "School-wide analytics and charts data")
    public ResponseEntity<ApiResponse<PerformanceReportResponse>> getAnalytics(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) Long yearId) {
        return ResponseEntity.ok(ApiResponse.ok(
                principalService.getSchoolAnalytics(
                        currentUser.getSchool().getSchoolId(), yearId)));
    }

    @PostMapping("/certificates/publish")
    @Operation(summary = "Publish student report card to blockchain")
    public ResponseEntity<ApiResponse<Map<String, Object>>> publishCertificate(
            @RequestBody Map<String, String> request) {
        String studentId = request.get("studentId");
        String ipfsHash = request.get("ipfsHash");
        String certHash = request.get("certHash");
        
        String txHash = blockchainService.registerCertificateOnChain(studentId, ipfsHash, certHash);
        
        Map<String, Object> response = Map.of(
                "success", true,
                "transactionHash", txHash,
                "timestamp", java.time.Instant.now().toString()
        );
        return ResponseEntity.ok(ApiResponse.ok("Certificate published on-chain successfully", response));
    }
}
