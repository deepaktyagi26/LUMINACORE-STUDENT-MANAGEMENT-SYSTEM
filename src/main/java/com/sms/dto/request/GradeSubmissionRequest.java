package com.sms.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class GradeSubmissionRequest {
    @NotNull
    @DecimalMin("0")
    private BigDecimal marksObtained;
    private String feedback;
}
