package com.sms.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SchoolClassResponse {
    private Long classId;
    private String name;
    private String className;
    private String grade;
    private String section;
}
