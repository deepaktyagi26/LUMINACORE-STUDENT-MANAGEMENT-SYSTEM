package com.sms.dto.response;
import com.sms.entity.Timetable;
import lombok.*;
import java.time.LocalTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TimeTableResponse {
    private Long slotId;
    private String dayOfWeek;
    private int periodNumber;
    private LocalTime startTime;
    private LocalTime endTime;
    private String subjectName;
    private String teacherName;
    private String roomNumber;
    private String className;
}
