package com.sms.dto.response;

import lombok.*;
import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PerformanceReportResponse {
    private long topPerformers;        // GPA >= 9
    private double classAverage;
    private long atRiskStudents;       // GPA < 6
    private double passRate;
    private List<StudentPerformance> students;
    private Map<String, Double> subjectAverages;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class StudentPerformance {
        private Long   studentId;
        private String studentName;
        private String rollNumber;
        private String className;
        private Map<String, String> subjectGrades;  // subject -> grade
        private double gpa;
        private String overallGrade;
        private String rank;
    }
}
