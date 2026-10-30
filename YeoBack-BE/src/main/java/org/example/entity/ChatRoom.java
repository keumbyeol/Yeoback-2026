package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "chat_room", uniqueConstraints = {
        @UniqueConstraint(name = "uk_chat_direct_key", columnNames = "direct_key"),
        @UniqueConstraint(name = "uk_chat_planner_room", columnNames = "planner_id")
}, indexes = {
        @Index(name = "idx_chat_room_planner", columnList = "planner_id")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class ChatRoom {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "room_id")
    private Long roomId;

    @Enumerated(EnumType.STRING)
    @Column(name = "room_type", nullable = false, length = 20)
    private ChatRoomType roomType;

    @Column(name = "room_name", length = 100)
    private String roomName;

    // 정렬된 사용자 ID 쌍: 작은ID:큰ID (DIRECT 전용, UNIQUE)
    @Column(name = "direct_key", length = 64, unique = true)
    private String directKey;

    // DIRECT / GROUP 채팅방은 null입니다.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "planner_id")
    private Planner planner;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        validate();
    }

    @PreUpdate
    protected void onUpdate() {
        validate();
    }

    private void validate() {
        if (roomType == null) {
            throw new IllegalStateException("채팅방 유형이 필요합니다.");
        }
        if ((roomType == ChatRoomType.DIRECT) != (directKey != null)) {
            throw new IllegalStateException("DIRECT 채팅방은 directKey가 필요합니다.");
        }
        if ((roomType == ChatRoomType.PLANNER) != (planner != null)) {
            throw new IllegalStateException("PLANNER 채팅방만 플래너를 연결할 수 있습니다.");
        }
    }

    public void rename(String roomName) {
        if (roomType == ChatRoomType.DIRECT) {
            throw new IllegalStateException("1:1 채팅방 이름은 변경할 수 없습니다.");
        }
        if (roomName == null || roomName.isBlank() || roomName.length() > 100) {
            throw new IllegalArgumentException("채팅방 이름은 1~100자여야 합니다.");
        }
        this.roomName = roomName.trim();
    }
}
