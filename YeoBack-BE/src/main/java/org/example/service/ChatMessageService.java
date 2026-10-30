package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.ChatDto;

import org.example.entity.ChatMessage;
import org.example.entity.ChatRoom;
import org.example.entity.ChatRoomMember;
import org.example.entity.User;

import org.example.repository.ChatMessageRepository;
import org.example.repository.ChatRoomMemberRepository;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import org.springframework.http.HttpStatus;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageService {

    private final ChatRoomService roomService;

    private final ChatMessageRepository messageRepository;

    private final ChatRoomMemberRepository memberRepository;

    private final SimpMessagingTemplate messagingTemplate;

    // =========================================================
    // 채팅방별 안 읽은 메시지 응답
    // =========================================================

    public record RoomUnreadCount(
            Long roomId,
            long unreadCount
    ) {
    }

    // =========================================================
    // 메시지 전송
    // =========================================================

    @Transactional
    public ChatDto.MessageResponse send(
            Long roomId,
            String email,
            String content
    ) {
        ChatRoom room = roomService.requireAccess(roomId, email);
        User sender = roomService.currentUser(email);

        if (content == null || content.isBlank() || content.length() > 5000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "메시지는 1~5000자여야 합니다."
            );
        }

        ChatMessage saved = messageRepository.saveAndFlush(
                ChatMessage.builder()
                        .room(room)
                        .sender(sender)
                        .content(content.trim())
                        .build()
        );

        ChatDto.MessageResponse response = toResponse(saved);

        Runnable broadcast = () -> messagingTemplate.convertAndSend(
                "/topic/chat/" + roomId,
                response
        );

        if (
                TransactionSynchronizationManager.isActualTransactionActive()
                        && TransactionSynchronizationManager.isSynchronizationActive()
        ) {
            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {
                        @Override
                        public void afterCommit() {
                            broadcast.run();
                        }
                    }
            );
        } else {
            broadcast.run();
        }

        return response;
    }

    // =========================================================
    // 메시지 기록 조회
    // =========================================================

    @Transactional(readOnly = true)
    public List<ChatDto.MessageResponse> history(
            Long roomId,
            String email,
            Long before,
            int size
    ) {
        roomService.requireAccess(roomId, email);

        int limit = Math.max(1, Math.min(size, 100));

        List<ChatMessage> messages;

        if (before == null) {
            messages = messageRepository
                    .findByRoom_RoomId(
                            roomId,
                            PageRequest.of(
                                    0,
                                    limit,
                                    Sort.by(
                                            Sort.Direction.DESC,
                                            "messageId"
                                    )
                            )
                    )
                    .getContent();
        } else {
            messages = messageRepository
                    .findByRoom_RoomIdAndMessageIdLessThanOrderByMessageIdDesc(
                            roomId,
                            before,
                            PageRequest.of(0, limit)
                    );
        }

        return messages.stream()
                .map(this::toResponse)
                .toList();
    }

    // =========================================================
    // 전체 안 읽은 메시지 개수
    // =========================================================

    @Transactional
    public long unreadCount(String email) {
        return roomUnreadCounts(email)
                .stream()
                .mapToLong(RoomUnreadCount::unreadCount)
                .sum();
    }

    // =========================================================
    // 추가: 채팅방별 안 읽은 메시지 개수
    //
    // GET /api/chat/rooms/unread-counts
    //
    // DIRECT / GROUP / PLANNER 모두 포함
    // =========================================================

    @Transactional
    public List<RoomUnreadCount> roomUnreadCounts(String email) {
        User me = roomService.currentUser(email);
        Long myUserId = me.getUserId();

        // myRooms()는 플래너 채팅방을 생성할 수 있으므로
        // 읽기 전용 트랜잭션을 사용하지 않습니다.
        List<ChatDto.RoomResponse> rooms = roomService.myRooms(email);

        List<RoomUnreadCount> results = new ArrayList<>();

        for (ChatDto.RoomResponse roomResponse : rooms) {
            Long roomId = roomResponse.roomId();

            // 플래너 채팅방을 포함하여 실제 접근 권한 확인
            ChatRoom room = roomService.requireAccess(roomId, email);

            ChatRoomMember member = memberRepository
                    .findByRoom_RoomIdAndUser_UserId(roomId, myUserId)
                    .orElse(null);

            long count;

            if (member != null) {
                count = countUnread(roomId, myUserId, member);
            } else {
                // 아직 읽음 상태가 생성되지 않은 플래너 채팅방
                LocalDateTime joinedAt = room.getCreatedAt();

                count = messageRepository.countUnreadMessagesSinceJoined(
                        roomId,
                        joinedAt,
                        myUserId
                );
            }

            results.add(new RoomUnreadCount(roomId, count));
        }

        return results;
    }

    // =========================================================
    // 특정 채팅방 읽음 처리
    // =========================================================

    @Transactional
    public long markRoomRead(
            Long roomId,
            String email
    ) {
        ChatRoom room = roomService.requireAccess(roomId, email);
        User me = roomService.currentUser(email);

        Long myUserId = me.getUserId();

        ChatRoomMember member = memberRepository
                .findByRoom_RoomIdAndUser_UserId(roomId, myUserId)
                .orElse(null);

        if (member == null) {
            member = memberRepository.saveAndFlush(
                    ChatRoomMember.builder()
                            .room(room)
                            .user(me)
                            .build()
            );
        }

        ChatMessage latestMessage = messageRepository
                .findTopByRoom_RoomIdOrderByMessageIdDesc(roomId)
                .orElse(null);

        if (latestMessage != null) {
            member.markRead(latestMessage);
        }

        memberRepository.save(member);

        return countUnread(roomId, myUserId, member);
    }

    // =========================================================
    // 채팅방별 안 읽은 메시지 계산
    // =========================================================

    private long countUnread(
            Long roomId,
            Long userId,
            ChatRoomMember member
    ) {
        ChatMessage lastReadMessage = member.getLastReadMessage();

        if (lastReadMessage != null) {
            return messageRepository.countUnreadMessages(
                    roomId,
                    lastReadMessage.getMessageId(),
                    userId
            );
        }

        return messageRepository.countUnreadMessagesSinceJoined(
                roomId,
                member.getJoinedAt(),
                userId
        );
    }

    // =========================================================
    // 메시지 응답 변환
    // =========================================================

    private ChatDto.MessageResponse toResponse(ChatMessage message) {
        return new ChatDto.MessageResponse(
                message.getMessageId(),
                message.getRoom().getRoomId(),
                message.getSender().getUserId(),
                message.getSender().getNickname(),
                message.getContent(),
                message.getCreatedAt()
        );
    }
}