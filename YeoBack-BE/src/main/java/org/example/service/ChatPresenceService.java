package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.ChatDto;
import org.example.entity.ChatRoom;
import org.example.entity.ChatRoomType;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatPresenceService {
    private final ChatRoomService roomService;
    private final GlobalPresenceService globalPresence;
    private final SimpMessagingTemplate messagingTemplate;

    // 과거 join/leave 메시지와 호환: 접속 여부는 전역 WebSocket 연결로 판단
    public void join(Long roomId, String email, String sessionId) {
        roomService.requireAccess(roomId, email);
        broadcast(roomId);
    }
    public void leave(Long roomId, String sessionId) { /* 채팅방 이탈은 전역 온라인 상태에 영향 없음 */ }
    public void disconnect(String sessionId) { /* GlobalPresenceService에서 세션 정리 */ }

    @Transactional(readOnly = true)
    public ChatDto.PresenceResponse online(Long roomId, String email) {
        ChatRoom room = roomService.requireAccess(roomId, email);
        ChatDto.PresenceResponse base = snapshot(room);
        if (room.getRoomType() != ChatRoomType.DIRECT) return base;
        Long me = roomService.currentUser(email).getUserId();
        boolean otherOnline = roomService.memberUserIds(room).stream()
                .anyMatch(id -> !id.equals(me) && globalPresence.isOnline(id));
        return new ChatDto.PresenceResponse(roomId, base.onlineCount(), otherOnline);
    }

    @Transactional(readOnly = true)
    public void broadcast(Long roomId) {
        roomService.findRoom(roomId).ifPresent(room -> messagingTemplate.convertAndSend(
                "/topic/chat/" + roomId + "/presence", snapshot(room)));
    }

    private ChatDto.PresenceResponse snapshot(ChatRoom room) {
        List<Long> ids = roomService.memberUserIds(room);
        int count = globalPresence.countOnline(ids);
        // DIRECT 방은 구독자가 본인 관점에서 상대방 여부를 계산하도록 별도 개인 상태 API 제공.
        // 공통 브로드캐스트는 접속 인원만 전달하여 개인정보 노출을 줄입니다.
        return new ChatDto.PresenceResponse(room.getRoomId(), count, false);
    }
}
