package com.sms.dto.response;
import lombok.*;
import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MarksResponse {
    private Long markId;
    private String subjectName;
    private String examName;
    private String term;
    private BigDecimal theoryMarks;
    private BigDecimal practicalMarks;
    private BigDecimal totalMarks;
    private BigDecimal maxMarks;
    private String grade;
    private double percentage;
    private boolean isAbsent;
    private String remarks;
}
