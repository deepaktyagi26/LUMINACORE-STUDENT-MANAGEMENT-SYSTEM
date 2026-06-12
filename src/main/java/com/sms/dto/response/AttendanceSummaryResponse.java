package com.sms.dto.response;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AttendanceSummaryResponse {
    private long totalDays;
    private long presentDays;
    private long absentDays;
    private long lateDays;
    private long halfDays;
    private double attendancePercentage;
}
