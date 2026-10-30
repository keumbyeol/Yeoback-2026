package org.example.service;

import lombok.RequiredArgsConstructor;

import org.example.dto.FriendDto;

import org.example.entity.Friend;
import org.example.entity.FriendStatus;
import org.example.entity.NotificationType;
import org.example.entity.User;

import org.example.repository.FriendRepository;
import org.example.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FriendService {

    private final FriendRepository friendRepository;
    private final UserRepository userRepository;

    // 알림 서비스
    private final NotificationService notificationService;

    // -------------------------------------------------------------------------
    // 친구 요청 보내기
    // POST /api/friends
    // -------------------------------------------------------------------------

    @Transactional
    public FriendDto.Response sendRequest(
            String myEmail,
            FriendDto.Request request
    ) {

        User requester = findUser(myEmail);

        User receiver = findUser(
                request.getReceiverEmail()
        );

        // 자기 자신에게 친구 요청 방지
        if (
                requester.getEmail()
                        .equals(receiver.getEmail())
        ) {
            throw new RuntimeException(
                    "자기 자신에게 친구 요청을 보낼 수 없습니다."
            );
        }

        // A -> B 관계 확인
        boolean forwardExists =
                friendRepository.existsByRequesterAndReceiver(
                        requester,
                        receiver
                );

        // B -> A 관계 확인
        boolean reverseExists =
                friendRepository.existsByRequesterAndReceiver(
                        receiver,
                        requester
                );

        // 이미 친구 관계 또는 요청이 존재하는 경우
        if (forwardExists || reverseExists) {
            throw new RuntimeException(
                    "이미 친구이거나 친구 요청이 존재합니다."
            );
        }

        // 친구 요청 생성
        Friend friend = Friend.builder()
                .requester(requester)
                .receiver(receiver)
                .status(FriendStatus.PENDING)
                .build();

        Friend savedFriend = friendRepository.save(friend);

        // ---------------------------------------------------------------------
        // 친구 요청 알림
        //
        // A가 B에게 요청
        // -> B에게 알림
        //
        // referenceId = friendId
        // ---------------------------------------------------------------------

        notificationService.createNotification(
                receiver,
                NotificationType.FRIEND_REQUEST,
                requester.getNickname()
                        + "님이 친구 요청을 보냈습니다.",
                savedFriend.getFriendId()
        );

        return toResponse(
                savedFriend,
                requester
        );
    }

    // -------------------------------------------------------------------------
    // 받은 친구 요청 조회
    // GET /api/friends/requests/received
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getReceivedRequests(
            String myEmail
    ) {

        User me = findUser(myEmail);

        return friendRepository
                .findByReceiverAndStatus(
                        me,
                        FriendStatus.PENDING
                )
                .stream()
                .map(
                        friend -> toResponse(
                                friend,
                                me
                        )
                )
                .toList();
    }

    // -------------------------------------------------------------------------
    // 보낸 친구 요청 조회
    // GET /api/friends/requests/sent
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getSentRequests(
            String myEmail
    ) {

        User me = findUser(myEmail);

        return friendRepository
                .findByRequesterAndStatus(
                        me,
                        FriendStatus.PENDING
                )
                .stream()
                .map(
                        friend -> toResponse(
                                friend,
                                me
                        )
                )
                .toList();
    }

    // -------------------------------------------------------------------------
    // 친구 요청 수락
    // PATCH /api/friends/{friendId}/accept
    // -------------------------------------------------------------------------

    @Transactional
    public FriendDto.Response acceptRequest(
            String myEmail,
            Long friendId
    ) {

        User me = findUser(myEmail);

        Friend friend = friendRepository
                .findById(friendId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "친구 요청을 찾을 수 없습니다."
                        )
                );

        // 요청 받은 사람만 수락 가능
        if (
                !friend.getReceiver()
                        .getEmail()
                        .equals(myEmail)
        ) {
            throw new RuntimeException(
                    "친구 요청을 수락할 권한이 없습니다."
            );
        }

        // PENDING 상태에서만 수락 가능
        if (
                friend.getStatus()
                        != FriendStatus.PENDING
        ) {
            throw new RuntimeException(
                    "이미 처리된 친구 요청입니다."
            );
        }

        // ---------------------------------------------------------------------
        // 친구 상태 변경
        // PENDING -> ACCEPTED
        // ---------------------------------------------------------------------

        friend.accept();

        // ---------------------------------------------------------------------
        // 기존 친구 요청 알림 ACCEPTED 처리
        //
        // PENDING -> ACCEPTED
        // isRead -> true
        // ---------------------------------------------------------------------

        notificationService.acceptRequestNotification(
                me,
                NotificationType.FRIEND_REQUEST,
                friend.getFriendId()
        );

        // ---------------------------------------------------------------------
        // 친구 요청 수락 알림
        //
        // 요청을 보낸 사람에게 수락 알림 전송
        // ---------------------------------------------------------------------

        notificationService.createNotification(
                friend.getRequester(),
                NotificationType.FRIEND_ACCEPTED,
                me.getNickname()
                        + "님이 친구 요청을 수락했습니다.",
                friend.getFriendId()
        );

        return toResponse(
                friend,
                me
        );
    }

    // -------------------------------------------------------------------------
    // 친구 요청 거절
    // PATCH /api/friends/{friendId}/reject
    // -------------------------------------------------------------------------

    @Transactional
    public void rejectRequest(
            String myEmail,
            Long friendId
    ) {

        User me = findUser(myEmail);

        Friend friend = friendRepository
                .findById(friendId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "친구 요청을 찾을 수 없습니다."
                        )
                );

        // 요청 받은 사람만 거절 가능
        if (
                !friend.getReceiver()
                        .getEmail()
                        .equals(myEmail)
        ) {
            throw new RuntimeException(
                    "친구 요청을 거절할 권한이 없습니다."
            );
        }

        // PENDING 상태에서만 거절 가능
        if (
                friend.getStatus()
                        != FriendStatus.PENDING
        ) {
            throw new RuntimeException(
                    "이미 처리된 친구 요청입니다."
            );
        }

        // ---------------------------------------------------------------------
        // 친구 상태 변경
        // PENDING -> REJECTED
        // ---------------------------------------------------------------------

        friend.reject();

        // ---------------------------------------------------------------------
        // 기존 친구 요청 알림 REJECTED 처리
        //
        // PENDING -> REJECTED
        // isRead -> true
        //
        // 요청을 보낸 사람에게 별도 거절 알림은 생성하지 않음
        // ---------------------------------------------------------------------

        notificationService.rejectRequestNotification(
                me,
                NotificationType.FRIEND_REQUEST,
                friend.getFriendId()
        );
    }

    // -------------------------------------------------------------------------
    // 내 친구 목록
    // GET /api/friends
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getFriends(
            String myEmail
    ) {

        User me = findUser(myEmail);

        // 내가 친구 요청을 보냈고 수락된 관계
        List<Friend> sentFriends =
                friendRepository.findByRequesterAndStatus(
                        me,
                        FriendStatus.ACCEPTED
                );

        // 내가 친구 요청을 받았고 수락된 관계
        List<Friend> receivedFriends =
                friendRepository.findByReceiverAndStatus(
                        me,
                        FriendStatus.ACCEPTED
                );

        List<FriendDto.Response> result =
                new ArrayList<>();

        // 내가 요청자인 친구 목록
        sentFriends
                .stream()
                .map(
                        friend -> toResponse(
                                friend,
                                me
                        )
                )
                .forEach(result::add);

        // 내가 수신자인 친구 목록
        receivedFriends
                .stream()
                .map(
                        friend -> toResponse(
                                friend,
                                me
                        )
                )
                .forEach(result::add);

        return result;
    }

    // -------------------------------------------------------------------------
    // 친구 삭제
    // DELETE /api/friends/{friendId}
    // -------------------------------------------------------------------------

    @Transactional
    public void deleteFriend(
            String myEmail,
            Long friendId
    ) {

        Friend friend = friendRepository
                .findById(friendId)
                .orElseThrow(
                        () -> new RuntimeException(
                                "친구 관계를 찾을 수 없습니다."
                        )
                );

        // 내가 요청자인지 확인
        boolean isRequester =
                friend.getRequester()
                        .getEmail()
                        .equals(myEmail);

        // 내가 수신자인지 확인
        boolean isReceiver =
                friend.getReceiver()
                        .getEmail()
                        .equals(myEmail);

        // 관계에 속한 사용자만 삭제 가능
        if (!isRequester && !isReceiver) {
            throw new RuntimeException(
                    "친구를 삭제할 권한이 없습니다."
            );
        }

        // 수락된 친구 관계만 삭제 가능
        if (
                friend.getStatus()
                        != FriendStatus.ACCEPTED
        ) {
            throw new RuntimeException(
                    "친구 상태가 아닙니다."
            );
        }

        friendRepository.delete(friend);
    }

    // -------------------------------------------------------------------------
    // 공통: 이메일로 사용자 조회
    // -------------------------------------------------------------------------

    private User findUser(
            String email
    ) {

        return userRepository
                .findByEmail(email)
                .orElseThrow(
                        () -> new RuntimeException(
                                "사용자를 찾을 수 없습니다."
                        )
                );
    }

    // -------------------------------------------------------------------------
    // 공통: 친구 응답 DTO 변환
    //
    // 항상 로그인한 사용자를 기준으로
    // 상대방의 정보를 반환한다.
    //
    // friendId = 친구 관계 ID
    // userId   = 상대방 사용자 ID
    // -------------------------------------------------------------------------

    private FriendDto.Response toResponse(
            Friend friend,
            User me
    ) {

        // 내가 친구 요청을 보냈는지 확인
        boolean sentByMe =
                friend.getRequester()
                        .getEmail()
                        .equals(me.getEmail());

        // 내가 요청자라면 상대방은 receiver
        // 내가 수신자라면 상대방은 requester
        User otherUser =
                sentByMe
                        ? friend.getReceiver()
                        : friend.getRequester();

        return new FriendDto.Response(

                // 친구 관계 ID
                friend.getFriendId(),

                // 상대방 사용자 ID
                // 1:1 채팅방 생성에 사용
                otherUser.getUserId(),

                // 상대방 이메일
                otherUser.getEmail(),

                // 상대방 닉네임
                otherUser.getNickname(),

                // 상대방 프로필 이미지
                otherUser.getProfileImage(),

                // 친구 상태
                friend.getStatus().name(),

                // 내가 보낸 요청인지 여부
                sentByMe,

                // 친구 관계 생성 시간
                friend.getCreatedAt()
        );
    }
}