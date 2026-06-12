package com.sms.dto.response;

import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TeacherDashboardResponse {
    private long totalClasses;
    private long totalStudents;
    private long activeAssignments;
    private long pendingSubmissions;
    private List<TimeTableResponse> todaySchedule;
    private List<NoticeResponse> recentNotices;
}
