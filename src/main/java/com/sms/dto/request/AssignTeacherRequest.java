package com.sms.dto.request;
import jakarta.validation.constraints.*;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AssignTeacherRequest {
    @NotNull public Long teacherId;
    @NotNull public Long classId;
    @NotNull public Long subjectId;
    public boolean isClassTeacher;
}
