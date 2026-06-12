package com.sms.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class MarkEntryRequest {
    @NotNull public Long studentId;
    @NotNull public Long subjectId;
    @NotNull public Long examTypeId;
    @DecimalMin("0") public BigDecimal theoryMarks;
    @DecimalMin("0") public BigDecimal practicalMarks;
    @NotNull @DecimalMin("1") public BigDecimal maxMarks;
    public String remarks;
    public Boolean isAbsent;
}
