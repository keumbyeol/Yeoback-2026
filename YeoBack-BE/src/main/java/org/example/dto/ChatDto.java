package org.example.dto;

import java.time.LocalDateTime;
import java.util.List;

public final class ChatDto {
    private ChatDto() {}
    public record CreateRoomRequest(String roomName, List<Long> userIds) {}
    public record InviteRequest(List<Long> userIds) {}
    public record SendMessageRequest(String content) {}
    public record RenameRoomRequest(String name) {}
    public record RoomResponse(Long roomId, String type, String name, Long plannerId,
                               List<UserResponse> members, MessageResponse lastMessage) {}
    public record UserResponse(Long userId, String nickname, String profileImage) {}
    public record MessageResponse(Long messageId, Long roomId, Long senderId,
                                  String senderNickname, String content, LocalDateTime createdAt) {}
    // DIRECT: otherOnline = 상대방 접속 여부; GROUP/PLANNER: onlineCount = 본인 포함 접속자 수
    public record PresenceResponse(Long roomId, int onlineCount, boolean otherOnline) {}
    public record PlannerPresenceResponse(Long plannerId, int onlineCount) {}
}
