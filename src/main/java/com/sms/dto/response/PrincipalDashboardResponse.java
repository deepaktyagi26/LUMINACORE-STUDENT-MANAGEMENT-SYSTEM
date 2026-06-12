package com.sms.dto.response;

import lombok.*;
import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PrincipalDashboardResponse {
    private long totalStudents;
    private long totalTeachers;
    private double avgAttendancePercent;
    private double avgGpa;
    private long totalClasses;
    private long activeNotices;
    private String attendanceDate;
    // chart data
    private Map<String, Double> weeklyAttendance;      // day -> pct
    private Map<String, Double> subjectPerformance;    // subject -> avg marks
    private Map<String, Long>   gradeDistribution;     // grade -> count
    private List<NoticeResponse> recentNotices;
    private List<ClassAttendanceSummary> classWiseAttendance;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ClassAttendanceSummary {
        private String className;
        private long presentCount;
        private long totalStudents;
    }
}
