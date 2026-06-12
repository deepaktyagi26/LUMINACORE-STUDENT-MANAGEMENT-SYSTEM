package com.sms.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class SubmitAssignmentRequest {
    @NotNull public Long assignmentId;
    public String remarks;
    public String fileUrl;
}
