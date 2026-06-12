package com.sms.dto.response;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SubjectResponse {
    private Long subjectId;
    private String name;
    private String code;
    private String subjectType;
}
