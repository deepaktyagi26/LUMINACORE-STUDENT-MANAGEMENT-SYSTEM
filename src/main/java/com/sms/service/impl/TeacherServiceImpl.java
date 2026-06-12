package com.sms.service.impl;

import com.sms.dto.request.*;
import com.sms.dto.response.*;
import com.sms.entity.*;
import com.sms.entity.Attendance.AttendanceStatus;
import com.sms.entity.AssignmentSubmission.SubmissionStatus;
import com.sms.exception.BadRequestException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.*;
import com.sms.service.TeacherService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TeacherServiceImpl implements TeacherService {

    private final UserRepository userRepository;
    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final SchoolClassRepository classRepository;
    private final SubjectRepository subjectRepository;
    private final AcademicYearRepository yearRepository;
    private final AttendanceRepository attendanceRepository;
    private final MarksRepository marksRepository;
    private final NoticeRepository noticeRepository;
    private final TimetableRepository timetableRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    private final ExamTypeRepository examTypeRepository;

    private Teacher getTeacherEntity(Long teacherUserId) {
        return teacherRepository.findByUserUserId(teacherUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found for user: " + teacherUserId));
    }

    private AcademicYear getCurrentAcademicYear(Long schoolId) {
        return yearRepository.findBySchoolSchoolIdAndIsCurrentTrue(schoolId)
                .orElseThrow(() -> new ResourceNotFoundException("No active academic year found for school: " + schoolId));
    }

    @Override
    public TeacherDashboardResponse getDashboard(Long teacherUserId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Timetable> slots = timetableRepository.findByTeacherTeacherIdAndAcademicYearYearId(
                teacher.getTeacherId(), currentYear.getYearId());

        Set<Long> classIds = slots.stream().map(s -> s.getSchoolClass().getClassId()).collect(Collectors.toSet());
        long totalClasses = classIds.size();

        long totalStudents = 0;
        if (!classIds.isEmpty()) {
            totalStudents = studentRepository.countBySchoolClassClassIdInAndAcademicYearYearId(classIds, currentYear.getYearId());
        }

        long activeAssignments = assignmentRepository.countByTeacherTeacherIdAndStatus(
                teacher.getTeacherId(), Assignment.AssignmentStatus.active);

        long pendingSubmissions = submissionRepository.countByAssignmentTeacherTeacherIdAndStatus(
                teacher.getTeacherId(), SubmissionStatus.pending);

        // Get today's schedule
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
            todaySchedule = slots.stream()
                    .filter(s -> s.getDayOfWeek() == finalDayEnum)
                    .sorted(Comparator.comparing(Timetable::getPeriodNumber))
                    .map(this::toTimetableResponse)
                    .collect(Collectors.toList());
        }

        // Fetch recent active notices (limit to 5)
        Page<Notice> noticePage = noticeRepository.findActiveForAudience(
                schoolId, "teachers", PageRequest.of(0, 100));
        List<NoticeResponse> recentNotices = noticePage.getContent().stream()
                .filter(n -> n.getAudience() != Notice.Audience.class_
                        || n.getTargetClass() == null
                        || classIds.contains(n.getTargetClass().getClassId()))
                .limit(5)
                .map(this::toNoticeResponse)
                .collect(Collectors.toList());

        return TeacherDashboardResponse.builder()
                .totalClasses(totalClasses)
                .totalStudents(totalStudents)
                .activeAssignments(activeAssignments)
                .pendingSubmissions(pendingSubmissions)
                .todaySchedule(todaySchedule)
                .recentNotices(recentNotices)
                .build();
    }

    @Override
    public List<TeacherClassResponse> getAssignedClassesAndSubjects(Long teacherUserId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Timetable> slots = timetableRepository.findByTeacherTeacherIdAndAcademicYearYearId(
                teacher.getTeacherId(), currentYear.getYearId());

        // Use a set to prevent duplicates of class-subject mapping
        Map<String, TeacherClassResponse> uniqueMappings = new HashMap<>();
        for (Timetable slot : slots) {
            String key = slot.getSchoolClass().getClassId() + "-" + slot.getSubject().getSubjectId();
            if (!uniqueMappings.containsKey(key)) {
                long studentCount = studentRepository.findBySchoolClassClassIdAndAcademicYearYearId(
                        slot.getSchoolClass().getClassId(), currentYear.getYearId()).size();
                uniqueMappings.put(key, TeacherClassResponse.builder()
                        .classId(slot.getSchoolClass().getClassId())
                        .className(slot.getSchoolClass().getDisplayName())
                        .subjectId(slot.getSubject().getSubjectId())
                        .subjectName(slot.getSubject().getName())
                        .subjectCode(slot.getSubject().getCode())
                        .studentCount(studentCount)
                        .build());
            }
        }

        return new ArrayList<>(uniqueMappings.values());
    }

    @Override
    public List<StudentResponse> getStudentsByClass(Long teacherUserId, Long classId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        // Optional check: Is this class taught by the teacher?
        List<Timetable> slots = timetableRepository.findByTeacherTeacherIdAndAcademicYearYearId(
                teacher.getTeacherId(), currentYear.getYearId());
        boolean isTaught = slots.stream().anyMatch(s -> s.getSchoolClass().getClassId().equals(classId));
        if (!isTaught) {
            throw new BadRequestException("Class " + classId + " is not assigned to this teacher.");
        }

        List<Student> students = studentRepository.findBySchoolClassClassIdAndAcademicYearYearId(classId, currentYear.getYearId());
        return students.stream().map(this::toStudentResponse).collect(Collectors.toList());
    }

    @Override
    public List<AttendanceResponse> getAttendanceByClassAndDate(Long teacherUserId, Long classId, LocalDate date) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        // Fetch marked attendance
        List<Attendance> records = attendanceRepository.findByClassAndDate(classId, date);
        return records.stream().map(this::toAttendanceResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void submitAttendance(Long teacherUserId, BulkAttendanceRequest request) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        SchoolClass schoolClass = classRepository.findById(request.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class", request.getClassId()));

        for (BulkAttendanceRequest.Entry entry : request.getEntries()) {
            Student student = studentRepository.findById(entry.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", entry.getStudentId()));

            if (!student.getSchoolClass().getClassId().equals(request.getClassId())) {
                throw new BadRequestException("Student " + student.getStudentId() + " does not belong to class " + request.getClassId());
            }

            Optional<Attendance> existing = attendanceRepository.findByStudentStudentIdAndAttDateAndSubjectIsNull(
                    student.getStudentId(), request.getDate());

            if (existing.isPresent()) {
                Attendance att = existing.get();
                att.setStatus(entry.getStatus());
                att.setRemarks(entry.getRemarks());
                att.setTeacher(teacher);
                att.setUpdatedAt(LocalDateTime.now());
                attendanceRepository.save(att);
            } else {
                Attendance att = Attendance.builder()
                        .student(student)
                        .schoolClass(schoolClass)
                        .teacher(teacher)
                        .academicYear(currentYear)
                        .attDate(request.getDate())
                        .status(entry.getStatus())
                        .remarks(entry.getRemarks())
                        .markedAt(LocalDateTime.now())
                        .updatedAt(LocalDateTime.now())
                        .build();
                attendanceRepository.save(att);
            }
        }
        log.info("Attendance recorded successfully for class {} on date {}", request.getClassId(), request.getDate());
    }

    @Override
    @Transactional
    public void submitMarks(Long teacherUserId, List<MarkEntryRequest> requests) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        for (MarkEntryRequest req : requests) {
            Student student = studentRepository.findById(req.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student", req.getStudentId()));

            Subject subject = subjectRepository.findById(req.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject", req.getSubjectId()));

            ExamType examType = examTypeRepository.findById(req.getExamTypeId())
                    .orElseThrow(() -> new ResourceNotFoundException("ExamType", req.getExamTypeId()));

            Optional<Marks> existing = marksRepository.findByStudentStudentIdAndSubjectSubjectIdAndExamTypeExamTypeIdAndAcademicYearYearId(
                    student.getStudentId(), subject.getSubjectId(), examType.getExamTypeId(), currentYear.getYearId());

            if (existing.isPresent()) {
                Marks marks = existing.get();
                marks.setTheoryMarks(req.getTheoryMarks());
                marks.setPracticalMarks(req.getPracticalMarks());
                marks.setMaxMarks(req.getMaxMarks());
                marks.setIsAbsent(req.getIsAbsent() != null ? req.getIsAbsent() : false);
                marks.setRemarks(req.getRemarks());
                marks.setTeacher(teacher);
                marks.computeGrade();
                marksRepository.save(marks);
            } else {
                Marks marks = Marks.builder()
                        .student(student)
                        .subject(subject)
                        .examType(examType)
                        .schoolClass(student.getSchoolClass())
                        .academicYear(currentYear)
                        .teacher(teacher)
                        .theoryMarks(req.getTheoryMarks())
                        .practicalMarks(req.getPracticalMarks())
                        .maxMarks(req.getMaxMarks())
                        .isAbsent(req.getIsAbsent() != null ? req.getIsAbsent() : false)
                        .remarks(req.getRemarks())
                        .build();
                marks.computeGrade();
                marksRepository.save(marks);
            }
        }
        log.info("Marks updated successfully by teacher ID: {}", teacher.getTeacherId());
    }

    @Override
    public List<MarksResponse> getMarksByClassSubjectExam(Long teacherUserId, Long classId, Long subjectId, Long examTypeId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Marks> marks = marksRepository.findByClassAndExamAndYear(classId, examTypeId, currentYear.getYearId());
        return marks.stream()
                .filter(m -> m.getSubject().getSubjectId().equals(subjectId))
                .map(this::toMarksResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<AssignmentResponse> getAssignments(Long teacherUserId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        List<Assignment> list = assignmentRepository.findByTeacherTeacherId(teacher.getTeacherId());
        return list.stream().map(this::toAssignmentResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public AssignmentResponse createAssignment(Long teacherUserId, CreateAssignmentRequest request) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        SchoolClass schoolClass = classRepository.findById(request.getClassId())
                .orElseThrow(() -> new ResourceNotFoundException("Class", request.getClassId()));

        Subject subject = subjectRepository.findById(request.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject", request.getSubjectId()));

        Assignment assignment = Assignment.builder()
                .teacher(teacher)
                .schoolClass(schoolClass)
                .subject(subject)
                .academicYear(currentYear)
                .title(request.getTitle())
                .description(request.getDescription())
                .fileUrl(request.getFileUrl())
                .dueDate(request.getDueDate())
                .maxMarks(request.getMaxMarks() != null ? request.getMaxMarks() : java.math.BigDecimal.ZERO)
                .isGraded(request.getIsGraded() != null ? request.getIsGraded() : false)
                .status(request.getStatus() != null ? request.getStatus() : Assignment.AssignmentStatus.active)
                .build();

        return toAssignmentResponse(assignmentRepository.save(assignment));
    }

    @Override
    @Transactional
    public AssignmentResponse updateAssignment(Long teacherUserId, Long assignmentId, CreateAssignmentRequest request) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", assignmentId));

        if (!assignment.getTeacher().getTeacherId().equals(teacher.getTeacherId())) {
            throw new BadRequestException("You do not have permission to modify this assignment.");
        }

        if (request.getClassId() != null) {
            SchoolClass schoolClass = classRepository.findById(request.getClassId())
                    .orElseThrow(() -> new ResourceNotFoundException("Class", request.getClassId()));
            assignment.setSchoolClass(schoolClass);
        }

        if (request.getSubjectId() != null) {
            Subject subject = subjectRepository.findById(request.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject", request.getSubjectId()));
            assignment.setSubject(subject);
        }

        if (request.getTitle() != null) assignment.setTitle(request.getTitle());
        if (request.getDescription() != null) assignment.setDescription(request.getDescription());
        if (request.getFileUrl() != null) assignment.setFileUrl(request.getFileUrl());
        if (request.getDueDate() != null) assignment.setDueDate(request.getDueDate());
        if (request.getMaxMarks() != null) assignment.setMaxMarks(request.getMaxMarks());
        if (request.getIsGraded() != null) assignment.setIsGraded(request.getIsGraded());
        if (request.getStatus() != null) assignment.setStatus(request.getStatus());

        return toAssignmentResponse(assignmentRepository.save(assignment));
    }

    @Override
    @Transactional
    public void deleteAssignment(Long teacherUserId, Long assignmentId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", assignmentId));

        if (!assignment.getTeacher().getTeacherId().equals(teacher.getTeacherId())) {
            throw new BadRequestException("You do not have permission to delete this assignment.");
        }

        assignmentRepository.delete(assignment);
        log.info("Assignment {} deleted by teacher {}", assignmentId, teacher.getTeacherId());
    }

    @Override
    public List<AssignmentSubmissionResponse> getSubmissions(Long teacherUserId, Long assignmentId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", assignmentId));

        if (!assignment.getTeacher().getTeacherId().equals(teacher.getTeacherId())) {
            throw new BadRequestException("You do not have permission to view submissions for this assignment.");
        }

        List<AssignmentSubmission> submissions = submissionRepository.findByAssignmentAssignmentId(assignmentId);
        return submissions.stream().map(this::toSubmissionResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void gradeSubmission(Long teacherUserId, Long submissionId, GradeSubmissionRequest request) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("Submission", submissionId));

        if (!submission.getAssignment().getTeacher().getTeacherId().equals(teacher.getTeacherId())) {
            throw new BadRequestException("You do not have permission to grade this submission.");
        }

        submission.setMarksObtained(request.getMarksObtained());
        submission.setFeedback(request.getFeedback());
        submission.setGradedAt(LocalDateTime.now());
        submission.setStatus(SubmissionStatus.graded);

        submissionRepository.save(submission);
        log.info("Submission {} graded by teacher {}", submissionId, teacher.getTeacherId());
    }

    @Override
    public List<TimeTableResponse> getTimetable(Long teacherUserId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Timetable> list = timetableRepository.findByTeacherTeacherIdAndAcademicYearYearId(
                teacher.getTeacherId(), currentYear.getYearId());

        return list.stream()
                .sorted(Comparator.comparing(Timetable::getDayOfWeek).thenComparing(Timetable::getPeriodNumber))
                .map(this::toTimetableResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public NoticeResponse createNotice(Long teacherUserId, CreateNoticeRequest request) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        User creator = teacher.getUser();

        SchoolClass targetClass = null;
        if (request.getTargetClassId() != null) {
            targetClass = classRepository.findById(request.getTargetClassId()).orElse(null);
        }

        Notice notice = Notice.builder()
                .school(teacher.getSchool())
                .createdBy(creator)
                .title(request.getTitle())
                .body(request.getBody())
                .noticeType(request.getNoticeType() != null ? request.getNoticeType() : Notice.NoticeType.general)
                .audience(request.getAudience() != null ? request.getAudience() : Notice.Audience.class_)
                .targetClass(targetClass)
                .attachmentUrl(request.getAttachmentUrl())
                .expiresAt(request.getExpiresAt())
                .isPublished(request.isPublishNow())
                .publishedAt(request.isPublishNow() ? LocalDateTime.now() : null)
                .build();

        return toNoticeResponse(noticeRepository.save(notice));
    }

    // ── Mappings ──────────────────────────────────────────────────

    private StudentResponse toStudentResponse(Student s) {
        return StudentResponse.builder()
                .studentId(s.getStudentId())
                .userId(s.getUser().getUserId())
                .fullName(s.getUser().getFullName())
                .email(s.getUser().getEmail())
                .phone(s.getUser().getPhone())
                .gender(s.getUser().getGender() != null ? s.getUser().getGender().name() : null)
                .dateOfBirth(s.getUser().getDateOfBirth())
                .profilePic(s.getUser().getProfilePic())
                .rollNumber(s.getRollNumber())
                .admissionNumber(s.getAdmissionNumber())
                .admissionDate(s.getAdmissionDate())
                .bloodGroup(s.getBloodGroup())
                .house(s.getHouse())
                .className(s.getSchoolClass().getDisplayName())
                .classId(s.getSchoolClass().getClassId())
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

    private AssignmentSubmissionResponse toSubmissionResponse(AssignmentSubmission s) {
        return AssignmentSubmissionResponse.builder()
                .submissionId(s.getSubmissionId())
                .studentId(s.getStudent().getStudentId())
                .studentName(s.getStudent().getUser().getFullName())
                .rollNumber(s.getStudent().getRollNumber())
                .fileUrl(s.getFileUrl())
                .remarks(s.getRemarks())
                .marksObtained(s.getMarksObtained())
                .feedback(s.getFeedback())
                .submittedAt(s.getSubmittedAt())
                .gradedAt(s.getGradedAt())
                .status(s.getStatus())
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

    @Override
    public List<NoticeResponse> getNotices(Long teacherUserId) {
        Teacher teacher = getTeacherEntity(teacherUserId);
        Long schoolId = teacher.getSchool().getSchoolId();
        AcademicYear currentYear = getCurrentAcademicYear(schoolId);

        List<Timetable> slots = timetableRepository.findByTeacherTeacherIdAndAcademicYearYearId(
                teacher.getTeacherId(), currentYear.getYearId());
        Set<Long> classIds = slots.stream().map(s -> s.getSchoolClass().getClassId()).collect(Collectors.toSet());

        Page<Notice> noticePage = noticeRepository.findActiveForAudience(
                schoolId, "teachers", PageRequest.of(0, 100));

        return noticePage.getContent().stream()
                .filter(n -> n.getAudience() != Notice.Audience.class_
                        || n.getTargetClass() == null
                        || classIds.contains(n.getTargetClass().getClassId()))
                .map(this::toNoticeResponse)
                .collect(Collectors.toList());
    }
}
