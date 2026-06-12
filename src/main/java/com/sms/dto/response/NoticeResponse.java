package com.sms.dto.response;
import com.sms.entity.Notice;
import lombok.*;
import java.time.LocalDateTime;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NoticeResponse {
    private Long noticeId;
    private String title;
    private String body;
    private Notice.NoticeType noticeType;
    private Notice.Audience audience;
    private String createdByName;
    private LocalDateTime publishedAt;
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
    private String attachmentUrl;
}
