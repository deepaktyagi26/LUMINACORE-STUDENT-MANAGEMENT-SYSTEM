package com.sms.dto.request;
import com.sms.entity.Notice;
import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CreateNoticeRequest {
    @NotBlank public String title;
    @NotBlank public String body;
    public Notice.NoticeType noticeType;
    public Notice.Audience   audience;
    public Long              targetClassId;
    public String            attachmentUrl;
    public LocalDateTime     expiresAt;
    public boolean           publishNow;
}
