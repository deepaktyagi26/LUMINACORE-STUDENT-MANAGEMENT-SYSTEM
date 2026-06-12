package com.sms.dto.request;
import com.sms.entity.Attendance;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class BulkAttendanceRequest {
    @NotNull public Long classId;
    @NotNull public LocalDate date;
    @NotNull @Size(min=1) public List<Entry> entries;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class Entry {
        @NotNull public Long studentId;
        @NotNull public Attendance.AttendanceStatus status;
        public String remarks;
    }
}
