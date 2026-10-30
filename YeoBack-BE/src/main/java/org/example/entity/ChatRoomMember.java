package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "chat_room_member",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_chat_room_member_room_user", columnNames = {"room_id", "user_id"}),
        indexes = @Index(name = "idx_chat_room_member_user", columnList = "user_id"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class ChatRoomMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_member_id")
    private Long roomMemberId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "room_id", nullable = false)
    private ChatRoom room;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "joined_at", nullable = false, updatable = false)
    private LocalDateTime joinedAt;

    // 마지막으로 읽은 메시지 ID. 초기값 null = 아직 읽은 메시지 없음.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "last_read_message_id")
    private ChatMessage lastReadMessage;

    @PrePersist
    protected void onCreate() {
        if (joinedAt == null) joinedAt = LocalDateTime.now();
    }

    public void markRead(ChatMessage message) {
        if (message == null || room == null || message.getRoom() == null
                || !room.getRoomId().equals(message.getRoom().getRoomId())) {
            throw new IllegalArgumentException("같은 채팅방의 메시지만 읽음 처리할 수 있습니다.");
        }
        if (lastReadMessage == null
                || message.getMessageId() > lastReadMessage.getMessageId()) {
            lastReadMessage = message;
        }
    }
}
