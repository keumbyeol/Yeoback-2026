package org.example.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.ArrayList;
import java.util.List;

public class PlannerChatDto {
    @Getter @Setter @NoArgsConstructor
    public static class Request {
        private String message;
        private List<HistoryMessage> history = new ArrayList<>();
    }
    @Getter @Setter @NoArgsConstructor
    public static class HistoryMessage {
        private String role;
        private String content;
    }
    @Getter @Setter @NoArgsConstructor
    public static class PythonRequest {
        private Long plannerId;
        private Long userId;
        private String message;
        private List<HistoryMessage> history = new ArrayList<>();
    }
    @Getter @Setter @NoArgsConstructor
    public static class Response {
        private String answer;
        private boolean needsConfirmation;
        private List<ProposedChange> proposedChanges = new ArrayList<>();
        private List<String> warnings = new ArrayList<>();
    }
    @Getter @Setter @NoArgsConstructor
    public static class ProposedChange {
        private String action;
        private Long detailId;
        private Integer dayNumber;
        private Integer travelOrder;
        private String placeType;
        private Long placeId;
        private String customTitle;
        private String duration;
        private String time;
        private String reason;
    }
    @Getter @Setter @NoArgsConstructor
    public static class ExpectedDetail {
        private Long detailId;
        private Integer dayNumber;
        private Integer travelOrder;
    }
    @Getter @Setter @NoArgsConstructor
    public static class ApplyRequest {
        private List<ProposedChange> proposedChanges = new ArrayList<>();
        // AI 제안을 받은 시점의 모든 일정 ID/일차/순서
        private List<ExpectedDetail> expectedDetails;
    }
    @Getter @Setter @NoArgsConstructor
    public static class ApplyResponse {
        private String message;
        private int appliedCount;
        private List<ExpectedDetail> details = new ArrayList<>();
    }
}
