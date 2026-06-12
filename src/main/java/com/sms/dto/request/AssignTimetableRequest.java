package com.sms.dto.request;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AssignTimetableRequest {
    @NotNull(message = "Class ID is required")
    private Long classId;

    @NotNull(message = "Subject ID is required")
    private Long subjectId;

    @NotNull(message = "Teacher ID is required")
    private Long teacherId;

    @NotBlank(message = "Day of week is required")
    private String dayOfWeek;

    @NotNull(message = "Period number is required")
    @Min(value = 1, message = "Period number must be between 1 and 7")
    @Max(value = 7, message = "Period number must be between 1 and 7")
    private Integer periodNumber;

    @NotBlank(message = "Start time is required")
    private String startTime; // "HH:mm"

    @NotBlank(message = "End time is required")
    private String endTime; // "HH:mm"

    private String roomNumber;
}
