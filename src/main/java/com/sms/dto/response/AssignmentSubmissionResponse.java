package com.sms.dto.response;

import com.sms.entity.AssignmentSubmission.SubmissionStatus;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AssignmentSubmissionResponse {
    private Long submissionId;
    private Long studentId;
    private String studentName;
    private String rollNumber;
    private String fileUrl;
    private String remarks;
    private BigDecimal marksObtained;
    private String feedback;
    private LocalDateTime submittedAt;
    private LocalDateTime gradedAt;
    private SubmissionStatus status;
}
