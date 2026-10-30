package org.example.repository;

import org.example.entity.ChatMessage;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChatMessageRepository
        extends JpaRepository<ChatMessage, Long> {

    // -------------------------------------------------------------------------
    // 기존 메시지 조회
    // -------------------------------------------------------------------------

    // 최신순 페이지 조회
    Page<ChatMessage> findByRoom_RoomId(
            Long roomId,
            Pageable pageable
    );

    // 무한 스크롤: 특정 메시지보다 오래된 메시지 조회
    List<ChatMessage>
    findByRoom_RoomIdAndMessageIdLessThanOrderByMessageIdDesc(
            Long roomId,
            Long beforeMessageId,
            Pageable pageable
    );

    // 채팅방의 최신 메시지
    Optional<ChatMessage> findTopByRoom_RoomIdOrderByMessageIdDesc(
            Long roomId
    );

    // 기존 메서드 유지
    long countByRoom_RoomIdAndMessageIdGreaterThan(
            Long roomId,
            Long messageId
    );

    // -------------------------------------------------------------------------
    // 추가: 안 읽은 메시지 개수
    // -------------------------------------------------------------------------

    // 마지막으로 읽은 메시지 이후,
    // 본인이 보내지 않은 메시지만 계산
    @Query("""
            SELECT COUNT(m)
            FROM ChatMessage m
            WHERE m.room.roomId = :roomId
              AND m.messageId > :lastReadMessageId
              AND m.sender.userId <> :userId
            """)
    long countUnreadMessages(
            @Param("roomId") Long roomId,
            @Param("lastReadMessageId") Long lastReadMessageId,
            @Param("userId") Long userId
    );

    // 읽은 메시지가 한 개도 없을 때 사용
    // 채팅방에 들어온 이후의 메시지만 계산
    @Query("""
            SELECT COUNT(m)
            FROM ChatMessage m
            WHERE m.room.roomId = :roomId
              AND m.createdAt >= :joinedAt
              AND m.sender.userId <> :userId
            """)
    long countUnreadMessagesSinceJoined(
            @Param("roomId") Long roomId,
            @Param("joinedAt") java.time.LocalDateTime joinedAt,
            @Param("userId") Long userId
    );
}