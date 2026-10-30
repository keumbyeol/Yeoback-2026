package org.example.controller;

import lombok.RequiredArgsConstructor;

import org.example.dto.ChatDto;

import org.example.service.ChatMessageService;
import org.example.service.ChatPresenceService;
import org.example.service.ChatRoomService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatRoomController {

    private final ChatRoomService rooms;
    private final ChatMessageService messages;
    private final ChatPresenceService presence;

    // =========================================================
    // 1:1 채팅방 생성
    // =========================================================

    @PostMapping("/direct/{userId}")
    public ChatDto.RoomResponse direct(
            @PathVariable Long userId,
            Principal principal
    ) {
        return rooms.createDirect(principal.getName(), userId);
    }

    // =========================================================
    // 그룹 채팅방 생성
    // =========================================================

    @PostMapping("/groups")
    @ResponseStatus(HttpStatus.CREATED)
    public ChatDto.RoomResponse group(
            @RequestBody ChatDto.CreateRoomRequest request,
            Principal principal
    ) {
        return rooms.createGroup(principal.getName(), request);
    }

    // =========================================================
    // 플래너 채팅방 생성 또는 조회
    // =========================================================

    @PostMapping("/planners/{plannerId}")
    public ChatDto.RoomResponse planner(
            @PathVariable Long plannerId,
            Principal principal
    ) {
        return rooms.getOrCreatePlannerRoom(principal.getName(), plannerId);
    }

    // =========================================================
    // 내 채팅방 목록
    // =========================================================

    @GetMapping("/rooms")
    public List<ChatDto.RoomResponse> list(
            Principal principal
    ) {
        return rooms.myRooms(principal.getName());
    }

    // =========================================================
    // 전체 안 읽은 메시지 수
    // =========================================================

    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(
            Principal principal
    ) {
        long count = messages.unreadCount(principal.getName());

        return Map.of("unreadCount", count);
    }

    // =========================================================
    // 추가: 채팅방별 안 읽은 메시지 수
    //
    // 주의:
    // /rooms/{roomId}보다 먼저 선언하여
    // 경로를 명확히 구분합니다.
    // =========================================================

    @GetMapping("/rooms/unread-counts")
    public List<ChatMessageService.RoomUnreadCount> roomUnreadCounts(
            Principal principal
    ) {
        return messages.roomUnreadCounts(principal.getName());
    }

    // =========================================================
    // 채팅방 상세 조회
    // =========================================================

    @GetMapping("/rooms/{roomId}")
    public ChatDto.RoomResponse room(
            @PathVariable Long roomId,
            Principal principal
    ) {
        return rooms.getRoom(roomId, principal.getName());
    }

    // =========================================================
    // 채팅방 이름 변경
    // =========================================================

    @PatchMapping("/rooms/{roomId}/name")
    public ChatDto.RoomResponse rename(
            @PathVariable Long roomId,
            @RequestBody ChatDto.RenameRoomRequest request,
            Principal principal
    ) {
        return rooms.renameRoom(
                roomId,
                principal.getName(),
                request
        );
    }

    // =========================================================
    // 채팅방 참여자 초대
    // =========================================================

    @PostMapping("/rooms/{roomId}/members")
    public ChatDto.RoomResponse invite(
            @PathVariable Long roomId,
            @RequestBody ChatDto.InviteRequest request,
            Principal principal
    ) {
        return rooms.invite(
                roomId,
                principal.getName(),
                request
        );
    }

    // =========================================================
    // 채팅방 나가기
    // =========================================================

    @DeleteMapping("/rooms/{roomId}/members/me")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void leave(
            @PathVariable Long roomId,
            Principal principal
    ) {
        rooms.leave(roomId, principal.getName());
    }

    // =========================================================
    // 메시지 기록 조회
    // =========================================================

    @GetMapping("/rooms/{roomId}/messages")
    public List<ChatDto.MessageResponse> history(
            @PathVariable Long roomId,
            Principal principal,
            @RequestParam(required = false) Long before,
            @RequestParam(defaultValue = "30") int size
    ) {
        return messages.history(
                roomId,
                principal.getName(),
                before,
                size
        );
    }

    // =========================================================
    // 메시지 전송
    // =========================================================

    @PostMapping("/rooms/{roomId}/messages")
    public ChatDto.MessageResponse send(
            @PathVariable Long roomId,
            Principal principal,
            @RequestBody ChatDto.SendMessageRequest request
    ) {
        return messages.send(
                roomId,
                principal.getName(),
                request.content()
        );
    }

    // =========================================================
    // 특정 채팅방 읽음 처리
    // =========================================================

    @PatchMapping("/rooms/{roomId}/read")
    public Map<String, Long> markRead(
            @PathVariable Long roomId,
            Principal principal
    ) {
        long remaining = messages.markRoomRead(
                roomId,
                principal.getName()
        );

        return Map.of(
                "roomId", roomId,
                "unreadCount", remaining
        );
    }

    // =========================================================
    // 채팅방 접속 상태
    // =========================================================

    @GetMapping("/rooms/{roomId}/presence")
    public ChatDto.PresenceResponse online(
            @PathVariable Long roomId,
            Principal principal
    ) {
        return presence.online(roomId, principal.getName());
    }
}