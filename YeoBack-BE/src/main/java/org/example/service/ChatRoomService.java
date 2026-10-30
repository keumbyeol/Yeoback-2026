
package org.example.service;

import lombok.RequiredArgsConstructor;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.example.dto.ChatDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatRoomService {
    private final UserRepository userRepository;
    private final FriendRepository friendRepository;
    private final PlannerRepository plannerRepository;
    private final PlannerMemberRepository plannerMemberRepository;
    private final ChatRoomRepository roomRepository;
    private final ChatRoomMemberRepository memberRepository;
    private final ChatMessageRepository messageRepository;
    private final EntityManager entityManager;

    @Transactional(readOnly = true)
    public User currentUser(String email) {
        if (email == null || email.isBlank()) throw error(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        return userRepository.findByEmail(email)
                .orElseThrow(() -> error(HttpStatus.UNAUTHORIZED, "사용자를 찾을 수 없습니다."));
    }

    private ResponseStatusException error(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }

    private boolean isFriend(User a, User b) {
        return friendRepository.findByRequesterAndReceiver(a, b)
                .filter(f -> f.getStatus() == FriendStatus.ACCEPTED).isPresent()
                || friendRepository.findByRequesterAndReceiver(b, a)
                .filter(f -> f.getStatus() == FriendStatus.ACCEPTED).isPresent();
    }

    @Transactional(readOnly = true)
    public ChatRoom requireAccess(Long roomId, String email) {
        User user = currentUser(email);
        ChatRoom room = roomRepository.findById(roomId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "채팅방이 없습니다."));
        if (room.getRoomType() == ChatRoomType.PLANNER) {
            Planner planner = room.getPlanner();
            boolean owner = planner.getOwner().getUserId().equals(user.getUserId());
            boolean member = plannerMemberRepository.existsByPlanner_PlannerIdAndUser_UserId(
                    planner.getPlannerId(), user.getUserId());
            if (!owner && !member) throw error(HttpStatus.FORBIDDEN, "플래너 참여자가 아닙니다.");
        } else if (!memberRepository.existsByRoom_RoomIdAndUser_UserId(roomId, user.getUserId())) {
            throw error(HttpStatus.FORBIDDEN, "채팅방 참여자가 아닙니다.");
        }
        return room;
    }

    private void addMember(ChatRoom room, User user) {
        if (!memberRepository.existsByRoom_RoomIdAndUser_UserId(room.getRoomId(), user.getUserId())) {
            memberRepository.save(ChatRoomMember.builder().room(room).user(user).build());
        }
    }

    @Transactional
    public ChatDto.RoomResponse createDirect(String email, Long otherId) {
        User me = currentUser(email);
        User other = userRepository.findById(otherId)
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "상대 사용자가 없습니다."));
        if (me.getUserId().equals(otherId)) throw error(HttpStatus.BAD_REQUEST, "자기 자신과 채팅할 수 없습니다.");
        if (!isFriend(me, other)) throw error(HttpStatus.FORBIDDEN, "수락된 친구끼리만 채팅할 수 있습니다.");
        String directKey = Math.min(me.getUserId(), otherId) + ":" + Math.max(me.getUserId(), otherId);
        Optional<ChatRoom> existing = roomRepository.findByDirectKey(directKey);
        if (existing.isPresent()) return toResponse(existing.get());
        ChatRoom room = roomRepository.saveAndFlush(ChatRoom.builder()
                .roomType(ChatRoomType.DIRECT).directKey(directKey).createdBy(me).build());
        addMember(room, me);
        addMember(room, other);
        return toResponse(room);
    }

    @Transactional
    public ChatDto.RoomResponse createGroup(String email, ChatDto.CreateRoomRequest request) {
        User me = currentUser(email);
        if (request == null || request.roomName() == null || request.roomName().isBlank()
                || request.roomName().length() > 100) {
            throw error(HttpStatus.BAD_REQUEST, "그룹 채팅방 이름은 1~100자여야 합니다.");
        }
        Set<Long> ids = new LinkedHashSet<>(request.userIds() == null ? List.of() : request.userIds());
        ids.remove(me.getUserId());
        if (ids.isEmpty()) throw error(HttpStatus.BAD_REQUEST, "초대할 친구가 필요합니다.");
        if (ids.size() > 99 || ids.contains(null)) throw error(HttpStatus.BAD_REQUEST, "참여자 목록이 올바르지 않습니다.");
        List<User> invitees = userRepository.findAllById(ids);
        if (invitees.size() != ids.size()) throw error(HttpStatus.BAD_REQUEST, "존재하지 않는 사용자가 있습니다.");
        for (User invitee : invitees) {
            if (!isFriend(me, invitee)) throw error(HttpStatus.FORBIDDEN, "친구만 초대할 수 있습니다.");
        }
        ChatRoom room = roomRepository.save(ChatRoom.builder()
                .roomType(ChatRoomType.GROUP).roomName(request.roomName().trim()).createdBy(me).build());
        addMember(room, me);
        for (User invitee : invitees) addMember(room, invitee);
        return toResponse(room);
    }

    @Transactional
    public ChatDto.RoomResponse getOrCreatePlannerRoom(String email, Long plannerId) {
        User me = currentUser(email);
        // 동일 플래너의 동시 생성 요청을 직렬화합니다.
        Planner planner = entityManager.find(Planner.class, plannerId, LockModeType.PESSIMISTIC_WRITE);
        if (planner == null) throw error(HttpStatus.NOT_FOUND, "플래너가 없습니다.");
        boolean allowed = planner.getOwner().getUserId().equals(me.getUserId())
                || plannerMemberRepository.existsByPlanner_PlannerIdAndUser_UserId(plannerId, me.getUserId());
        if (!allowed) throw error(HttpStatus.FORBIDDEN, "플래너 참여자가 아닙니다.");
        ChatRoom room = roomRepository.findByPlanner_PlannerIdAndRoomType(plannerId, ChatRoomType.PLANNER)
                .orElseGet(() -> roomRepository.saveAndFlush(ChatRoom.builder()
                        .roomType(ChatRoomType.PLANNER).planner(planner)
                        .createdBy(planner.getOwner())
                        .roomName(planner.getTitle()).build()));
        return toResponse(room);
    }

    // 이전에 만들어진 플래너도 채팅방 목록 조회 시 자동 보완합니다.
    @Transactional
    public List<ChatDto.RoomResponse> myRooms(String email) {
        User me = currentUser(email);
        for (PlannerMember membership : plannerMemberRepository.findByUser_Email(email)) {
            Long plannerId = membership.getPlanner().getPlannerId();
            getOrCreatePlannerRoom(email, plannerId);
        }
        List<ChatRoom> rooms = new ArrayList<>(
                roomRepository.findMyNonPlannerRooms(me.getUserId(), ChatRoomType.PLANNER));
        rooms.addAll(roomRepository.findMyPlannerRooms(me.getUserId(), ChatRoomType.PLANNER));
        rooms.sort(Comparator.comparing(ChatRoom::getCreatedAt).reversed());
        return rooms.stream().map(this::toResponse).toList();
    }

    // 플래너 삭제 전에 참조 순서에 맞춰 메시지 및 채팅방을 삭제합니다.
    @Transactional
    public void deletePlannerRoom(Long plannerId) {
        Optional<ChatRoom> existing = roomRepository.findByPlanner_PlannerIdAndRoomType(
                plannerId, ChatRoomType.PLANNER);
        if (existing.isEmpty()) return;
        Long roomId = existing.get().getRoomId();
        entityManager.flush();
        entityManager.createNativeQuery(
                        "UPDATE chat_room_member SET last_read_message_id = NULL WHERE room_id = :roomId")
                .setParameter("roomId", roomId).executeUpdate();
        entityManager.createNativeQuery("DELETE FROM chat_room_member WHERE room_id = :roomId")
                .setParameter("roomId", roomId).executeUpdate();
        entityManager.createNativeQuery("DELETE FROM chat_message WHERE room_id = :roomId")
                .setParameter("roomId", roomId).executeUpdate();
        // JPA 삭제를 사용해 영속성 컨텍스트와 엔티티 생명주기를 유지합니다.
        roomRepository.delete(existing.get());
        roomRepository.flush();
    }

    // DIRECT를 제외한 채팅방 이름 변경. PLANNER는 플래너 멤버만 변경할 수 있습니다.
    @Transactional
    public ChatDto.RoomResponse renameRoom(Long roomId, String email, ChatDto.RenameRoomRequest request) {
        ChatRoom room = requireAccess(roomId, email);
        if (room.getRoomType() == ChatRoomType.DIRECT) {
            throw error(HttpStatus.BAD_REQUEST, "1:1 채팅방 이름은 변경할 수 없습니다.");
        }
        if (request == null || request.name() == null || request.name().isBlank()
                || request.name().trim().length() > 100) {
            throw error(HttpStatus.BAD_REQUEST, "채팅방 이름은 1~100자여야 합니다.");
        }
        room.rename(request.name());
        return toResponse(room);
    }

    @Transactional(readOnly = true)
    public ChatDto.RoomResponse getRoom(Long roomId, String email) {
        return toResponse(requireAccess(roomId, email));
    }

    @Transactional
    public ChatDto.RoomResponse invite(Long roomId, String email, ChatDto.InviteRequest request) {
        ChatRoom room = requireAccess(roomId, email);
        if (room.getRoomType() != ChatRoomType.GROUP) throw error(HttpStatus.BAD_REQUEST, "일반 그룹 채팅에서만 초대할 수 있습니다.");
        User me = currentUser(email);
        Set<Long> ids = new LinkedHashSet<>(request == null || request.userIds() == null ? List.of() : request.userIds());
        if (ids.isEmpty() || ids.size() > 99 || ids.contains(null)) throw error(HttpStatus.BAD_REQUEST, "초대할 사용자를 확인해 주세요.");
        List<User> users = userRepository.findAllById(ids);
        if (users.size() != ids.size()) throw error(HttpStatus.BAD_REQUEST, "존재하지 않는 사용자가 있습니다.");
        for (User user : users) {
            if (!isFriend(me, user)) throw error(HttpStatus.FORBIDDEN, "친구만 초대할 수 있습니다.");
            addMember(room, user);
        }
        return toResponse(room);
    }

    @Transactional
    public void leave(Long roomId, String email) {
        ChatRoom room = requireAccess(roomId, email);
        if (room.getRoomType() == ChatRoomType.PLANNER) {
            throw error(HttpStatus.BAD_REQUEST, "플래너 채팅 참여는 플래너 멤버 권한에 따라 결정됩니다.");
        }
        User me = currentUser(email);
        memberRepository.deleteByRoom_RoomIdAndUser_UserId(roomId, me.getUserId());
    }

    @Transactional(readOnly = true)
    public Optional<ChatRoom> findRoom(Long roomId) { return roomRepository.findById(roomId); }

    @Transactional(readOnly = true)
    public List<Long> memberUserIds(ChatRoom room) {
        if (room.getRoomType() == ChatRoomType.PLANNER) {
            LinkedHashSet<Long> ids = new LinkedHashSet<>();
            ids.add(room.getPlanner().getOwner().getUserId());
            plannerMemberRepository.findByPlanner_PlannerId(room.getPlanner().getPlannerId())
                    .forEach(pm -> ids.add(pm.getUser().getUserId()));
            return List.copyOf(ids);
        }
        return memberRepository.findByRoom_RoomId(room.getRoomId()).stream()
                .map(m -> m.getUser().getUserId()).distinct().toList();
    }

    private ChatDto.RoomResponse toResponse(ChatRoom room) {
        List<ChatDto.UserResponse> members;
        if (room.getRoomType() == ChatRoomType.PLANNER) {
            Map<Long, User> users = new LinkedHashMap<>();
            User owner = room.getPlanner().getOwner();
            users.put(owner.getUserId(), owner);
            for (PlannerMember pm : plannerMemberRepository.findByPlanner_PlannerId(room.getPlanner().getPlannerId())) {
                users.put(pm.getUser().getUserId(), pm.getUser());
            }
            members = users.values().stream().map(this::toUser).toList();
        } else {
            members = memberRepository.findByRoom_RoomId(room.getRoomId()).stream()
                    .map(m -> toUser(m.getUser())).toList();
        }
        ChatDto.MessageResponse last = messageRepository.findTopByRoom_RoomIdOrderByMessageIdDesc(room.getRoomId())
                .map(m -> new ChatDto.MessageResponse(m.getMessageId(), room.getRoomId(),
                        m.getSender().getUserId(), m.getSender().getNickname(), m.getContent(), m.getCreatedAt()))
                .orElse(null);
        return new ChatDto.RoomResponse(room.getRoomId(), room.getRoomType().name(),
                room.getRoomName() == null || room.getRoomName().isBlank()
                        ? (room.getRoomType() == ChatRoomType.PLANNER ? room.getPlanner().getTitle() : null)
                        : room.getRoomName(),
                room.getPlanner() == null ? null : room.getPlanner().getPlannerId(), members, last);
    }

    public ChatDto.UserResponse toUser(User user) {
        return new ChatDto.UserResponse(user.getUserId(), user.getNickname(), user.getProfileImage());
    }
}

