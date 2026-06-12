package com.sms.dto.response;
import lombok.*;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DashboardResponse {
    private double attendancePercentage;
    private double currentGpa;
    private int pendingAssignments;
    private int unreadNotices;
    private List<AssignmentResponse> upcomingAssignments;
    private List<NoticeResponse> recentNotices;
    private List<TimeTableResponse> todaySchedule;
}
