package org.example.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.example.dto.ChatDto;
import org.example.entity.ChatRoom;
import org.example.entity.ChatRoomType;

import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatPresenceService {

    private final ChatRoomService roomService;
    private final GlobalPresenceService globalPresence;
    private final SimpMessagingTemplate messagingTemplate;

    // =========================================================
    // 채팅방 입장
    //
    // DIRECT / GROUP / PLANNER 공통
    // =========================================================

    public void join(
            Long roomId,
            String email,
            String sessionId
    ) {
        log.info(
                "[Chat JOIN] 시작 roomId={}, sessionId={}",
                roomId,
                sessionId
        );

        // 1. 채팅방 접근 권한 확인
        //    권한 오류는 그대로 전달하여 무단 입장을 방지합니다.
        roomService.requireAccess(roomId, email);

        log.info(
                "[Chat JOIN] 접근 권한 확인 완료 roomId={}",
                roomId
        );

        // 2. 접속 상태 브로드캐스트
        //
        // 접속 상태 표시 실패가 채팅방 입장 전체를
        // 실패시키지 않도록 예외를 분리합니다.
        try {
            broadcast(roomId);

            log.info(
                    "[Chat JOIN] 접속 상태 브로드캐스트 완료 roomId={}",
                    roomId
            );
        } catch (Exception e) {
            log.error(
                    "[Chat JOIN] 접속 상태 브로드캐스트 실패 roomId={}",
                    roomId,
                    e
            );
        }
    }

    // =========================================================
    // 채팅방 퇴장
    //
    // 현재 접속 상태는 전역 WebSocket 연결 기준이므로
    // 개별 채팅방 퇴장 시 전역 접속 상태는 변경하지 않습니다.
    // =========================================================

    public void leave(
            Long roomId,
            String sessionId
    ) {
        log.debug(
                "[Chat LEAVE] roomId={}, sessionId={}",
                roomId,
                sessionId
        );
    }

    // =========================================================
    // WebSocket 연결 종료
    //
    // 실제 세션 정리는 GlobalPresenceService에서 담당
    // =========================================================

    public void disconnect(String sessionId) {
        log.debug(
                "[Chat DISCONNECT] sessionId={}",
                sessionId
        );
    }

    // =========================================================
    // 채팅방 접속 상태 조회
    //
    // DIRECT:
    // - 온라인 참여자 수
    // - 상대방 접속 여부
    //
    // GROUP / PLANNER:
    // - 온라인 참여자 수
    // =========================================================

    @Transactional(readOnly = true)
    public ChatDto.PresenceResponse online(
            Long roomId,
            String email
    ) {
        ChatRoom room = roomService.requireAccess(
                roomId,
                email
        );

        ChatDto.PresenceResponse base = snapshot(room);

        if (room.getRoomType() != ChatRoomType.DIRECT) {
            return base;
        }

        Long myUserId = roomService
                .currentUser(email)
                .getUserId();

        boolean otherOnline = roomService
                .memberUserIds(room)
                .stream()
                .anyMatch(userId ->
                        !userId.equals(myUserId)
                                && globalPresence.isOnline(userId)
                );

        return new ChatDto.PresenceResponse(
                roomId,
                base.onlineCount(),
                otherOnline
        );
    }

    // =========================================================
    // 접속 상태 브로드캐스트
    //
    // 채팅방 참여자 목록을 조회한 뒤
    // 현재 온라인 사용자 수를 전송합니다.
    // =========================================================

    @Transactional(readOnly = true)
    public void broadcast(Long roomId) {

        roomService.findRoom(roomId).ifPresent(room -> {

            ChatDto.PresenceResponse response =
                    snapshot(room);

            messagingTemplate.convertAndSend(
                    "/topic/chat/" + roomId + "/presence",
                    response
            );

            log.debug(
                    "[Chat PRESENCE] 브로드캐스트 roomId={}, onlineCount={}",
                    roomId,
                    response.onlineCount()
            );
        });
    }

    // =========================================================
    // 접속 상태 계산
    //
    // 플래너 채팅방은 ChatRoomService.memberUserIds()에서
    // 플래너 소유자와 참여자 목록을 조회합니다.
    // =========================================================

    private ChatDto.PresenceResponse snapshot(
            ChatRoom room
    ) {
        Long roomId = room.getRoomId();

        List<Long> memberIds = roomService.memberUserIds(
                room
        );

        int onlineCount = globalPresence.countOnline(
                memberIds
        );

        return new ChatDto.PresenceResponse(
                roomId,
                onlineCount,
                false
        );
    }
}