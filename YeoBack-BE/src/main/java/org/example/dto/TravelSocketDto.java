package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class TravelSocketDto {

    public enum ActionType {
        ADD_DETAIL,     // 일정 추가
        UPDATE_DETAIL,  // 일정 수정
        DELETE_DETAIL,  // 일정 삭제
        JOIN_MEMBER,    // 일행 참여
        LEAVE_MEMBER    // 일행 나가기
    }

    // 클라이언트 → 서버 메시지
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TravelActionMessage {
        private ActionType action;
        private Long travelId;
        private Long detailId;
        private Long destId;
        private Integer dayNumber;
        private Integer travelOrder;
        private String memo;
        private String loginId;
    }

    // 서버 → 클라이언트 메시지
    @Getter
    @AllArgsConstructor
    public static class TravelUpdateMessage {
        private ActionType action;
        private Long travelId;
        private Object data;
        private String message;
    }
}
