package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PlannerEventDto {

    // DETAIL_ADDED, DETAIL_UPDATED, DETAIL_DELETED,
    // MEMBER_JOINED, MEMBER_REMOVED, MEMBER_LEFT,
    // PLANNER_UPDATED, PLANNER_DELETED
    private String type;

    // 이벤트 종류에 맞는 데이터 (DetailResponse, MemberResponse, PlannerResponse, 삭제 시 id 등)
    private Object payload;
}