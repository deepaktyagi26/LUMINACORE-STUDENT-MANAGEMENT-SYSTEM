package com.sms.dto.response;
import com.sms.entity.Assignment;
import com.sms.entity.AssignmentSubmission;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AssignmentResponse {
    private Long assignmentId;
    private String title;
    private String description;
    private String subjectName;
    private String className;
    private LocalDate dueDate;
    private BigDecimal maxMarks;
    private Assignment.AssignmentStatus status;
    private String fileUrl;
    // submission info (populated for student view)
    private AssignmentSubmission.SubmissionStatus submissionStatus;
    private BigDecimal marksObtained;
    private String feedback;
}
