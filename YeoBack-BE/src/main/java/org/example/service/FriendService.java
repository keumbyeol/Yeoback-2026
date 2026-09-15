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

    // 알림
    private final NotificationService notificationService;


    // -------------------------------------------------------------------------
    // 친구 요청 보내기
    // -------------------------------------------------------------------------

    @Transactional
    public FriendDto.Response sendRequest(
            String myEmail,
            FriendDto.Request request
    ) {

        User requester =
                findUser(myEmail);

        User receiver =
                findUser(
                        request.getReceiverEmail()
                );


        // 자기 자신에게 친구 요청 방지
        if (
                requester
                        .getEmail()
                        .equals(
                                receiver.getEmail()
                        )
        ) {

            throw new RuntimeException(
                    "자기 자신에게 친구 요청을 보낼 수 없습니다."
            );
        }


        // A -> B 관계 확인
        boolean forwardExists =
                friendRepository
                        .existsByRequesterAndReceiver(
                                requester,
                                receiver
                        );


        // B -> A 관계 확인
        boolean reverseExists =
                friendRepository
                        .existsByRequesterAndReceiver(
                                receiver,
                                requester
                        );


        if (
                forwardExists ||
                        reverseExists
        ) {

            throw new RuntimeException(
                    "이미 친구이거나 친구 요청이 존재합니다."
            );
        }


        Friend friend =
                Friend.builder()
                        .requester(
                                requester
                        )
                        .receiver(
                                receiver
                        )
                        .status(
                                FriendStatus.PENDING
                        )
                        .build();


        Friend savedFriend =
                friendRepository.save(
                        friend
                );


        // ---------------------------------------------------------------------
        // 친구 요청 알림
        //
        // A가 B에게 요청
        // -> B에게 알림
        //
        // NotificationService에서
        // FRIEND_REQUEST는 actionStatus=PENDING으로 생성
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
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getReceivedRequests(
            String myEmail
    ) {

        User me =
                findUser(myEmail);


        return friendRepository
                .findByReceiverAndStatus(
                        me,
                        FriendStatus.PENDING
                )
                .stream()
                .map(
                        friend ->
                                toResponse(
                                        friend,
                                        me
                                )
                )
                .toList();
    }


    // -------------------------------------------------------------------------
    // 보낸 친구 요청 조회
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getSentRequests(
            String myEmail
    ) {

        User me =
                findUser(myEmail);


        return friendRepository
                .findByRequesterAndStatus(
                        me,
                        FriendStatus.PENDING
                )
                .stream()
                .map(
                        friend ->
                                toResponse(
                                        friend,
                                        me
                                )
                )
                .toList();
    }


    // -------------------------------------------------------------------------
    // 친구 요청 수락
    // -------------------------------------------------------------------------

    @Transactional
    public FriendDto.Response acceptRequest(
            String myEmail,
            Long friendId
    ) {

        User me =
                findUser(myEmail);


        Friend friend =
                friendRepository
                        .findById(
                                friendId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "친구 요청을 찾을 수 없습니다."
                                        )
                        );


        // 요청 받은 사람만 수락 가능
        if (
                !friend
                        .getReceiver()
                        .getEmail()
                        .equals(
                                myEmail
                        )
        ) {

            throw new RuntimeException(
                    "친구 요청을 수락할 권한이 없습니다."
            );
        }


        if (
                friend.getStatus()
                        != FriendStatus.PENDING
        ) {

            throw new RuntimeException(
                    "이미 처리된 친구 요청입니다."
            );
        }


        // ---------------------------------------------------------------------
        // Friend 상태 ACCEPTED
        // ---------------------------------------------------------------------

        friend.accept();


        // ---------------------------------------------------------------------
        // 기존 친구 요청 알림도 ACCEPTED 처리
        //
        // B가 받은 기존 알림:
        //
        // "A님이 친구 요청을 보냈습니다."
        //
        // PENDING -> ACCEPTED
        // isRead   -> true
        // ---------------------------------------------------------------------

        notificationService.acceptRequestNotification(
                me,
                NotificationType.FRIEND_REQUEST,
                friend.getFriendId()
        );


        // ---------------------------------------------------------------------
        // 친구 요청 수락 알림
        //
        // A가 B에게 요청했고 B가 수락
        // -> A(requester)에게 새 일반 알림
        //
        // FRIEND_ACCEPTED는
        // actionStatus=NONE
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
    // -------------------------------------------------------------------------

    @Transactional
    public void rejectRequest(
            String myEmail,
            Long friendId
    ) {

        User me =
                findUser(myEmail);


        Friend friend =
                friendRepository
                        .findById(
                                friendId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "친구 요청을 찾을 수 없습니다."
                                        )
                        );


        // 요청 받은 사람만 거절 가능
        if (
                !friend
                        .getReceiver()
                        .getEmail()
                        .equals(
                                myEmail
                        )
        ) {

            throw new RuntimeException(
                    "친구 요청을 거절할 권한이 없습니다."
            );
        }


        if (
                friend.getStatus()
                        != FriendStatus.PENDING
        ) {

            throw new RuntimeException(
                    "이미 처리된 친구 요청입니다."
            );
        }


        // ---------------------------------------------------------------------
        // Friend 상태 REJECTED
        // ---------------------------------------------------------------------

        friend.reject();


        // ---------------------------------------------------------------------
        // 기존 친구 요청 알림 REJECTED 처리
        //
        // PENDING -> REJECTED
        // isRead   -> true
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
    // -------------------------------------------------------------------------

    @Transactional(readOnly = true)
    public List<FriendDto.Response> getFriends(
            String myEmail
    ) {

        User me =
                findUser(myEmail);


        List<Friend> sentFriends =
                friendRepository
                        .findByRequesterAndStatus(
                                me,
                                FriendStatus.ACCEPTED
                        );


        List<Friend> receivedFriends =
                friendRepository
                        .findByReceiverAndStatus(
                                me,
                                FriendStatus.ACCEPTED
                        );


        List<FriendDto.Response> result =
                new ArrayList<>();


        sentFriends
                .stream()
                .map(
                        friend ->
                                toResponse(
                                        friend,
                                        me
                                )
                )
                .forEach(
                        result::add
                );


        receivedFriends
                .stream()
                .map(
                        friend ->
                                toResponse(
                                        friend,
                                        me
                                )
                )
                .forEach(
                        result::add
                );


        return result;
    }


    // -------------------------------------------------------------------------
    // 친구 삭제
    // -------------------------------------------------------------------------

    @Transactional
    public void deleteFriend(
            String myEmail,
            Long friendId
    ) {

        Friend friend =
                friendRepository
                        .findById(
                                friendId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "친구 관계를 찾을 수 없습니다."
                                        )
                        );


        boolean isRequester =
                friend
                        .getRequester()
                        .getEmail()
                        .equals(
                                myEmail
                        );


        boolean isReceiver =
                friend
                        .getReceiver()
                        .getEmail()
                        .equals(
                                myEmail
                        );


        if (
                !isRequester &&
                        !isReceiver
        ) {

            throw new RuntimeException(
                    "친구를 삭제할 권한이 없습니다."
            );
        }


        if (
                friend.getStatus()
                        != FriendStatus.ACCEPTED
        ) {

            throw new RuntimeException(
                    "친구 상태가 아닙니다."
            );
        }


        friendRepository.delete(
                friend
        );
    }


    // -------------------------------------------------------------------------
    // 공통
    // -------------------------------------------------------------------------

    private User findUser(
            String email
    ) {

        return userRepository
                .findByEmail(
                        email
                )
                .orElseThrow(
                        () ->
                                new RuntimeException(
                                        "사용자를 찾을 수 없습니다."
                                )
                );
    }


    /**
     * 항상 "나를 기준으로 상대방 정보"를 반환한다.
     */
    private FriendDto.Response toResponse(
            Friend friend,
            User me
    ) {

        boolean sentByMe =
                friend
                        .getRequester()
                        .getEmail()
                        .equals(
                                me.getEmail()
                        );


        User otherUser =
                sentByMe
                        ? friend.getReceiver()
                        : friend.getRequester();


        return new FriendDto.Response(
                friend.getFriendId(),

                otherUser.getEmail(),

                otherUser.getNickname(),

                otherUser.getProfileImage(),

                friend
                        .getStatus()
                        .name(),

                sentByMe,

                friend.getCreatedAt()
        );
    }
}