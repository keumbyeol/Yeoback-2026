package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.TravelDto;
import org.example.dto.TravelSocketDto;
import org.example.service.TravelService;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
@RequiredArgsConstructor
public class TravelWebSocketController {

    private final SimpMessagingTemplate messagingTemplate;
    private final TravelService travelService;

    // 일정 추가
    @MessageMapping("/travel/detail/add")
    public void addDetail(@Payload TravelSocketDto.TravelActionMessage message) {
        TravelDto.AddDetailRequest request = new TravelDto.AddDetailRequest(
                message.getDestId(),
                message.getDayNumber(),
                message.getTravelOrder(),
                message.getMemo()
        );

        TravelDto.DetailResponse detail = travelService.addDetail(message.getTravelId(), request);

        // 같은 여행 구독자 전체에게 브로드캐스트
        messagingTemplate.convertAndSend(
                "/topic/travel/" + message.getTravelId(),
                new TravelSocketDto.TravelUpdateMessage(
                        TravelSocketDto.ActionType.ADD_DETAIL,
                        message.getTravelId(),
                        detail,
                        "일정이 추가되었습니다."
                )
        );
    }

    // 일정 수정
    @MessageMapping("/travel/detail/update")
    public void updateDetail(@Payload TravelSocketDto.TravelActionMessage message) {
        TravelDto.UpdateDetailRequest request = new TravelDto.UpdateDetailRequest(
                message.getDayNumber(),
                message.getTravelOrder(),
                message.getMemo()
        );

        TravelDto.DetailResponse detail = travelService.updateDetail(message.getDetailId(), request);

        messagingTemplate.convertAndSend(
                "/topic/travel/" + message.getTravelId(),
                new TravelSocketDto.TravelUpdateMessage(
                        TravelSocketDto.ActionType.UPDATE_DETAIL,
                        message.getTravelId(),
                        detail,
                        "일정이 수정되었습니다."
                )
        );
    }

    // 일정 삭제
    @MessageMapping("/travel/detail/delete")
    public void deleteDetail(@Payload TravelSocketDto.TravelActionMessage message) {
        travelService.deleteDetail(message.getDetailId());

        messagingTemplate.convertAndSend(
                "/topic/travel/" + message.getTravelId(),
                new TravelSocketDto.TravelUpdateMessage(
                        TravelSocketDto.ActionType.DELETE_DETAIL,
                        message.getTravelId(),
                        message.getDetailId(),
                        "일정이 삭제되었습니다."
                )
        );
    }

    // 일행 참여 알림
    @MessageMapping("/travel/member/join")
    public void memberJoin(@Payload TravelSocketDto.TravelActionMessage message) {
        messagingTemplate.convertAndSend(
                "/topic/travel/" + message.getTravelId(),
                new TravelSocketDto.TravelUpdateMessage(
                        TravelSocketDto.ActionType.JOIN_MEMBER,
                        message.getTravelId(),
                        message.getLoginId(),
                        message.getLoginId() + "님이 여행에 참여했습니다."
                )
        );
    }
}
