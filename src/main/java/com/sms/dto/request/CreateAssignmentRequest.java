package com.sms.dto.request;

import com.sms.entity.Assignment.AssignmentStatus;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateAssignmentRequest {
    @NotNull
    private Long classId;
    @NotNull
    private Long subjectId;
    @NotBlank
    private String title;
    private String description;
    private String fileUrl;
    @NotNull
    private LocalDate dueDate;
    @DecimalMin("0")
    private BigDecimal maxMarks;
    private Boolean isGraded;
    private AssignmentStatus status;
}
