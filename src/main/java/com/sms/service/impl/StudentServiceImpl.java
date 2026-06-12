package com.sms.service.impl;

import com.sms.dto.request.SubmitAssignmentRequest;
import com.sms.dto.request.UpdateStudentProfileRequest;
import com.sms.dto.response.*;
import com.sms.entity.*;
import com.sms.entity.Attendance.AttendanceStatus;
import com.sms.entity.AssignmentSubmission.SubmissionStatus;
import com.sms.exception.BadRequestException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.*;
import com.sms.service.StudentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class StudentServiceImpl implements StudentService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AcademicYearRepository yearRepository;
    private final AttendanceRepository attendanceRepository;
    private final MarksRepository marksRepository;
    private final NoticeRepository noticeRepository;
    private final TimetableRepository timetableRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;

    private Student getStudentEntity(Long studentUserId) {
        return studentRepository.findByUserUserId(studentUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found for user: " + studentUserId));
    }

    private AcademicYear getCurrentAcademicYear(Long schoolId) {
        return yearRepository.findBySchoolSchoolIdAndIsCurrentTrue(schoolId)
                .orElseThrow(() -> new ResourceNotFoundException("No active academic year found for school: " + schoolId));
    }

    @Override
    public DashboardResponse getDashboard(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        // Attendance stats
        long present = 0, absent = 0, late = 0, halfDay = 0, onLeave = 0;
        List<Object[]> summaryData = attendanceRepository.getAttendanceSummary(student.getStudentId(), currentYear.getYearId());
        for (Object[] row : summaryData) {
            AttendanceStatus status = (AttendanceStatus) row[0];
            long count = (Long) row[1];
            if (status == AttendanceStatus.present) present = count;
            else if (status == AttendanceStatus.absent) absent = count;
            else if (status == AttendanceStatus.late) late = count;
            else if (status == AttendanceStatus.half_day) halfDay = count;
            else if (status == AttendanceStatus.on_leave) onLeave = count;
        }
        long totalDays = present + absent + late + halfDay + onLeave;
        double attendancePercentage = totalDays > 0 ? (present * 100.0) / totalDays : 0.0;
        attendancePercentage = Math.round(attendancePercentage * 10.0) / 10.0;

        // GPA stats
        List<Marks> marksList = marksRepository.findByStudentStudentIdAndAcademicYearYearId(student.getStudentId(), currentYear.getYearId());
        double avgPct = marksList.stream()
                .filter(m -> m.getMaxMarks() != null && m.getMaxMarks().doubleValue() > 0)
                .mapToDouble(m -> m.getTotalMarks().doubleValue() * 100.0 / m.getMaxMarks().doubleValue())
                .average().orElse(0.0);
        double currentGpa = Math.round(avgPct / 10.0 * 10.0) / 10.0;

        // Pending assignments
        List<Assignment> activeAssignments = assignmentRepository.findBySchoolClassClassIdAndAcademicYearYearIdAndStatus(
                student.getSchoolClass().getClassId(), currentYear.getYearId(), Assignment.AssignmentStatus.active);
        int pendingAssignments = 0;
        for (Assignment assignment : activeAssignments) {
            Optional<AssignmentSubmission> sub = submissionRepository.findByAssignmentAssignmentIdAndStudentStudentId(
                    assignment.getAssignmentId(), student.getStudentId());
            if (sub.isEmpty() || (sub.get().getStatus() != SubmissionStatus.submitted
                                 && sub.get().getStatus() != SubmissionStatus.graded
                                 && sub.get().getStatus() != SubmissionStatus.late)) {
                pendingAssignments++;
            }
        }

        // Fetch recent active notices (limit to 5)
        Page<Notice> noticePage = noticeRepository.findActiveForAudience(
                schoolId, "students", PageRequest.of(0, 100));
        List<NoticeResponse> recentNotices = noticePage.getContent().stream()
                .filter(n -> n.getTargetClass() == null || n.getTargetClass().getClassId().equals(student.getSchoolClass().getClassId()))
                .limit(5)
                .map(this::toNoticeResponse)
                .collect(Collectors.toList());

        // Upcoming assignments
        List<Assignment> upcoming = assignmentRepository.findUpcoming(
                student.getSchoolClass().getClassId(), currentYear.getYearId(), LocalDate.now());
        List<AssignmentResponse> upcomingAssignments = upcoming.stream()
                .map(a -> {
                    AssignmentResponse resp = toAssignmentResponse(a);
                    Optional<AssignmentSubmission> sub = submissionRepository.findByAssignmentAssignmentIdAndStudentStudentId(
                            a.getAssignmentId(), student.getStudentId());
                    if (sub.isPresent()) {
                        resp.setSubmissionStatus(sub.get().getStatus());
                        resp.setMarksObtained(sub.get().getMarksObtained());
                        resp.setFeedback(sub.get().getFeedback());
                    }
                    return resp;
                })
                .limit(5)
                .collect(Collectors.toList());

        // Today's schedule
        String dayOfWeekStr = LocalDate.now().getDayOfWeek().name();
        String capitalizedDay = dayOfWeekStr.substring(0, 1).toUpperCase() + dayOfWeekStr.substring(1).toLowerCase();
        Timetable.DayOfWeek dayEnum;
        try {
            dayEnum = Timetable.DayOfWeek.valueOf(capitalizedDay);
        } catch (Exception e) {
            dayEnum = null;
        }
        List<TimeTableResponse> todaySchedule = new ArrayList<>();
        if (dayEnum != null) {
            final Timetable.DayOfWeek finalDayEnum = dayEnum;
            List<Timetable> slots = timetableRepository.findBySchoolClassClassIdAndAcademicYearYearIdOrderByDayOfWeekAscPeriodNumberAsc(
                    student.getSchoolClass().getClassId(), currentYear.getYearId());
            todaySchedule = slots.stream()
                    .filter(s -> s.getDayOfWeek() == finalDayEnum)
                    .map(this::toTimetableResponse)
                    .collect(Collectors.toList());
        }

        return DashboardResponse.builder()
                .attendancePercentage(attendancePercentage)
                .currentGpa(currentGpa)
                .pendingAssignments(pendingAssignments)
                .unreadNotices(recentNotices.size())
                .upcomingAssignments(upcomingAssignments)
                .recentNotices(recentNotices)
                .todaySchedule(todaySchedule)
                .build();
    }

    @Override
    public StudentProfileResponse getProfile(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        return toStudentProfileResponse(student);
    }

    @Override
    @Transactional
    public StudentProfileResponse updateProfile(Long studentUserId, UpdateStudentProfileRequest request) {
        Student student = getStudentEntity(studentUserId);
        User user = student.getUser();

        if (request.getPhone() != null) user.setPhone(request.getPhone());
        if (request.getAddress() != null) user.setAddress(request.getAddress());
        userRepository.save(user);

        if (request.getParentPhone() != null) student.setParentPhone(request.getParentPhone());
        if (request.getParentEmail() != null) student.setParentEmail(request.getParentEmail());
        if (request.getEmergencyContact() != null) student.setEmergencyContact(request.getEmergencyContact());
        if (request.getTransportRoute() != null) student.setTransportRoute(request.getTransportRoute());
        studentRepository.save(student);

        log.info("Student profile updated for student ID: {}", student.getStudentId());
        return toStudentProfileResponse(student);
    }

    @Override
    public AttendanceSummaryResponse getAttendanceSummary(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        long present = 0, absent = 0, late = 0, halfDay = 0, onLeave = 0;
        List<Object[]> summaryData = attendanceRepository.getAttendanceSummary(student.getStudentId(), currentYear.getYearId());
        for (Object[] row : summaryData) {
            AttendanceStatus status = (AttendanceStatus) row[0];
            long count = (Long) row[1];
            if (status == AttendanceStatus.present) present = count;
            else if (status == AttendanceStatus.absent) absent = count;
            else if (status == AttendanceStatus.late) late = count;
            else if (status == AttendanceStatus.half_day) halfDay = count;
            else if (status == AttendanceStatus.on_leave) onLeave = count;
        }

        long totalDays = present + absent + late + halfDay + onLeave;
        double attendancePercentage = totalDays > 0 ? (present * 100.0) / totalDays : 0.0;
        attendancePercentage = Math.round(attendancePercentage * 10.0) / 10.0;

        return AttendanceSummaryResponse.builder()
                .totalDays(totalDays)
                .presentDays(present)
                .absentDays(absent)
                .lateDays(late)
                .halfDays(halfDay)
                .attendancePercentage(attendancePercentage)
                .build();
    }

    @Override
    public List<AttendanceResponse> getAttendanceHistory(Long studentUserId, LocalDate from, LocalDate to) {
        Student student = getStudentEntity(studentUserId);
        LocalDate fromDate = from != null ? from : LocalDate.now().withDayOfMonth(1);
        LocalDate toDate = to != null ? to : LocalDate.now();

        List<Attendance> records = attendanceRepository.findByStudentStudentIdAndAttDateBetweenAndSubjectIsNull(
                student.getStudentId(), fromDate, toDate);

        return records.stream().map(this::toAttendanceResponse).collect(Collectors.toList());
    }

    @Override
    public List<MarksResponse> getMarks(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Marks> marks = marksRepository.findByStudentStudentIdAndAcademicYearYearId(
                student.getStudentId(), currentYear.getYearId());

        return marks.stream().map(this::toMarksResponse).collect(Collectors.toList());
    }

    @Override
    public List<AssignmentResponse> getAssignments(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Assignment> assignments = assignmentRepository.findBySchoolClassClassIdAndAcademicYearYearIdAndStatus(
                student.getSchoolClass().getClassId(), currentYear.getYearId(), Assignment.AssignmentStatus.active);

        return assignments.stream().map(a -> {
            AssignmentResponse resp = toAssignmentResponse(a);
            Optional<AssignmentSubmission> sub = submissionRepository.findByAssignmentAssignmentIdAndStudentStudentId(
                    a.getAssignmentId(), student.getStudentId());
            if (sub.isPresent()) {
                resp.setSubmissionStatus(sub.get().getStatus());
                resp.setMarksObtained(sub.get().getMarksObtained());
                resp.setFeedback(sub.get().getFeedback());
            }
            return resp;
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AssignmentResponse submitAssignment(Long studentUserId, SubmitAssignmentRequest request) {
        Student student = getStudentEntity(studentUserId);
        Assignment assignment = assignmentRepository.findById(request.getAssignmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", request.getAssignmentId()));

        if (!assignment.getSchoolClass().getClassId().equals(student.getSchoolClass().getClassId())) {
            throw new BadRequestException("This assignment is not for your class.");
        }

        Optional<AssignmentSubmission> existing = submissionRepository.findByAssignmentAssignmentIdAndStudentStudentId(
                assignment.getAssignmentId(), student.getStudentId());

        AssignmentSubmission submission;
        if (existing.isPresent()) {
            submission = existing.get();
            if (submission.getStatus() == SubmissionStatus.graded) {
                throw new BadRequestException("This assignment has already been graded and cannot be resubmitted.");
            }
            submission.setFileUrl(request.getFileUrl());
            submission.setRemarks(request.getRemarks());
            submission.setSubmittedAt(LocalDateTime.now());
            submission.setStatus(LocalDate.now().isAfter(assignment.getDueDate()) ? SubmissionStatus.late : SubmissionStatus.submitted);
        } else {
            submission = AssignmentSubmission.builder()
                    .assignment(assignment)
                    .student(student)
                    .fileUrl(request.getFileUrl())
                    .remarks(request.getRemarks())
                    .submittedAt(LocalDateTime.now())
                    .status(LocalDate.now().isAfter(assignment.getDueDate()) ? SubmissionStatus.late : SubmissionStatus.submitted)
                    .build();
        }

        submissionRepository.save(submission);
        log.info("Assignment {} submitted successfully by student {}", assignment.getAssignmentId(), student.getStudentId());

        AssignmentResponse resp = toAssignmentResponse(assignment);
        resp.setSubmissionStatus(submission.getStatus());
        resp.setMarksObtained(submission.getMarksObtained());
        resp.setFeedback(submission.getFeedback());
        return resp;
    }

    @Override
    public List<TimeTableResponse> getTimetable(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Timetable> slots = timetableRepository.findBySchoolClassClassIdAndAcademicYearYearIdOrderByDayOfWeekAscPeriodNumberAsc(
                student.getSchoolClass().getClassId(), currentYear.getYearId());

        return slots.stream().map(this::toTimetableResponse).collect(Collectors.toList());
    }

    @Override
    public List<NoticeResponse> getNotices(Long studentUserId) {
        Student student = getStudentEntity(studentUserId);
        Long schoolId = student.getSchool().getSchoolId();

        Page<Notice> noticePage = noticeRepository.findActiveForAudience(
                schoolId, "students", PageRequest.of(0, 100));

        return noticePage.getContent().stream()
                .filter(n -> n.getTargetClass() == null || n.getTargetClass().getClassId().equals(student.getSchoolClass().getClassId()))
                .map(this::toNoticeResponse)
                .collect(Collectors.toList());
    }

    // ── Mappings ──────────────────────────────────────────────────

    private StudentProfileResponse toStudentProfileResponse(Student s) {
        return StudentProfileResponse.builder()
                .studentId(s.getStudentId())
                .userId(s.getUser().getUserId())
                .fullName(s.getUser().getFullName())
                .email(s.getUser().getEmail())
                .phone(s.getUser().getPhone())
                .gender(s.getUser().getGender() != null ? s.getUser().getGender().name() : null)
                .dateOfBirth(s.getUser().getDateOfBirth())
                .address(s.getUser().getAddress())
                .profilePic(s.getUser().getProfilePic())
                .rollNumber(s.getRollNumber())
                .admissionNumber(s.getAdmissionNumber())
                .admissionDate(s.getAdmissionDate())
                .bloodGroup(s.getBloodGroup())
                .house(s.getHouse())
                .className(s.getSchoolClass().getDisplayName())
                .parentName(s.getParentName())
                .parentPhone(s.getParentPhone())
                .parentEmail(s.getParentEmail())
                .emergencyContact(s.getEmergencyContact())
                .transportRoute(s.getTransportRoute())
                .academicYear(s.getAcademicYear().getLabel())
                .isActive(s.getUser().getIsActive())
                .build();
    }

    private AttendanceResponse toAttendanceResponse(Attendance a) {
        return AttendanceResponse.builder()
                .attendanceId(a.getAttendanceId())
                .studentId(a.getStudent().getStudentId())
                .studentName(a.getStudent().getUser().getFullName())
                .date(a.getAttDate())
                .status(a.getStatus())
                .remarks(a.getRemarks())
                .build();
    }

    private MarksResponse toMarksResponse(Marks m) {
        double pct = 0;
        if (m.getMaxMarks() != null && m.getMaxMarks().doubleValue() > 0) {
            pct = (m.getTotalMarks().doubleValue() * 100.0) / m.getMaxMarks().doubleValue();
            pct = Math.round(pct * 10.0) / 10.0;
        }

        return MarksResponse.builder()
                .markId(m.getMarkId())
                .subjectName(m.getSubject().getName())
                .examName(m.getExamType().getName())
                .term(m.getExamType().getTerm().name())
                .theoryMarks(m.getTheoryMarks())
                .practicalMarks(m.getPracticalMarks())
                .totalMarks(m.getTotalMarks())
                .maxMarks(m.getMaxMarks())
                .grade(m.getGrade())
                .percentage(pct)
                .isAbsent(m.getIsAbsent())
                .remarks(m.getRemarks())
                .build();
    }

    private AssignmentResponse toAssignmentResponse(Assignment a) {
        return AssignmentResponse.builder()
                .assignmentId(a.getAssignmentId())
                .title(a.getTitle())
                .description(a.getDescription())
                .subjectName(a.getSubject().getName())
                .className(a.getSchoolClass().getDisplayName())
                .dueDate(a.getDueDate())
                .maxMarks(a.getMaxMarks())
                .status(a.getStatus())
                .fileUrl(a.getFileUrl())
                .build();
    }

    private TimeTableResponse toTimetableResponse(Timetable tt) {
        return TimeTableResponse.builder()
                .slotId(tt.getSlotId())
                .dayOfWeek(tt.getDayOfWeek().name())
                .periodNumber(tt.getPeriodNumber())
                .startTime(tt.getStartTime())
                .endTime(tt.getEndTime())
                .subjectName(tt.getSubject().getName())
                .teacherName(tt.getTeacher().getUser().getFullName())
                .roomNumber(tt.getRoomNumber())
                .className(tt.getSchoolClass().getDisplayName())
                .build();
    }

    private NoticeResponse toNoticeResponse(Notice n) {
        return NoticeResponse.builder()
                .noticeId(n.getNoticeId())
                .title(n.getTitle())
                .body(n.getBody())
                .noticeType(n.getNoticeType())
                .audience(n.getAudience())
                .createdByName(n.getCreatedBy().getFullName())
                .publishedAt(n.getPublishedAt())
                .expiresAt(n.getExpiresAt())
                .attachmentUrl(n.getAttachmentUrl())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
