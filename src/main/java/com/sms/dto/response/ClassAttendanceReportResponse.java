package com.sms.dto.response;

import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ClassAttendanceReportResponse {
    private String className;
    private Long   classId;
    private String teacherName;
    private int    totalStudents;
    private long   presentToday;
    private long   absentToday;
    private double attendancePercent;
    private String status;   // "Good" / "Below Target"
    private List<StudentAttendanceSummary> studentSummaries;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class StudentAttendanceSummary {
        private Long   studentId;
        private String studentName;
        private String rollNumber;
        private long   presentDays;
        private long   absentDays;
        private long   lateDays;
        private long   totalDays;
        private double attendancePercent;
    }
}
