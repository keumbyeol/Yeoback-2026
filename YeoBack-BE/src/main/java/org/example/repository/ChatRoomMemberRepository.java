package org.example.repository;

import org.example.entity.ChatRoomMember;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRoomMemberRepository
        extends JpaRepository<ChatRoomMember, Long> {

    // 특정 채팅방에 사용자가 참여자로 등록되어 있는지 확인
    boolean existsByRoom_RoomIdAndUser_UserId(
            Long roomId,
            Long userId
    );

    // 특정 채팅방에서 사용자의 읽음 상태 조회
    Optional<ChatRoomMember> findByRoom_RoomIdAndUser_UserId(
            Long roomId,
            Long userId
    );

    // 채팅방의 전체 참여자 조회
    List<ChatRoomMember> findByRoom_RoomId(
            Long roomId
    );

    // 사용자가 참여한 채팅방 목록
    List<ChatRoomMember> findByUser_UserId(
            Long userId
    );

    // 채팅방 참여자 수
    long countByRoom_RoomId(
            Long roomId
    );

    // 채팅방 나가기
    void deleteByRoom_RoomIdAndUser_UserId(
            Long roomId,
            Long userId
    );
}