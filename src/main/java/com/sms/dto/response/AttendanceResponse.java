package com.sms.dto.response;
import com.sms.entity.Attendance;
import lombok.*;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AttendanceResponse {
    private Long attendanceId;
    private Long studentId;
    private String studentName;
    private LocalDate date;
    private Attendance.AttendanceStatus status;
    private String remarks;
}
