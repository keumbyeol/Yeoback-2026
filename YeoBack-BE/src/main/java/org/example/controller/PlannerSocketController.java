package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerDto;
import org.example.repository.TravelGroupRepository;
import org.example.service.PlannerService;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class PlannerSocketController {

    private final PlannerService plannerService;
    private final TravelGroupRepository travelGroupRepository;

    // 클라이언트 SEND 목적지: /pub/planners/{plannerId}/details/add
    @MessageMapping("/planners/{plannerId}/details/add")
    public void addDetail(
            @DestinationVariable Long plannerId,
            @Payload PlannerDto.AddDetailRequest request,
            Principal principal
    ) {
        assertMember(plannerId, principal);
        plannerService.addDetail(plannerId, request); // 저장 + 브로드캐스트는 서비스 내부에서 처리
    }

    // 클라이언트 SEND 목적지: /pub/planners/{plannerId}/details/update/{detailId}
    @MessageMapping("/planners/{plannerId}/details/update/{detailId}")
    public void updateDetail(
            @DestinationVariable Long plannerId,
            @DestinationVariable Long detailId,
            @Payload PlannerDto.UpdateDetailRequest request,
            Principal principal
    ) {
        assertMember(plannerId, principal);
        plannerService.updateDetail(detailId, request);
    }

    // 클라이언트 SEND 목적지: /pub/planners/{plannerId}/details/delete/{detailId}
    @MessageMapping("/planners/{plannerId}/details/delete/{detailId}")
    public void deleteDetail(
            @DestinationVariable Long plannerId,
            @DestinationVariable Long detailId,
            Principal principal
    ) {
        assertMember(plannerId, principal);
        plannerService.deleteDetail(detailId);
    }

    // 소켓으로 들어온 요청 보낸 사람이 실제로 이 플래너 멤버인지 검증
    // (SUBSCRIBE 때 이미 한 번 검증하지만, SEND는 별도 요청이라 여기서도 다시 확인)
    private void assertMember(Long plannerId, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("인증되지 않은 사용자입니다.");
        }
        boolean isMember = travelGroupRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, principal.getName());
        if (!isMember) {
            throw new IllegalArgumentException("해당 플래너에 대한 편집 권한이 없습니다.");
        }
    }
}