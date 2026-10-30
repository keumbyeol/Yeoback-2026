package org.example.repository;

import org.example.entity.Friend;
import org.example.entity.FriendStatus;
import org.example.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FriendRepository extends JpaRepository<Friend, Long> {

    // -------------------------------------------------------------------------
    // 두 사용자 사이에 이미 친구 요청/관계가 존재하는지 확인
    // -------------------------------------------------------------------------

    boolean existsByRequesterAndReceiver(
            User requester,
            User receiver
    );

    // -------------------------------------------------------------------------
    // 내가 보낸 친구 요청
    // -------------------------------------------------------------------------

    List<Friend> findByRequester(
            User requester
    );

    // -------------------------------------------------------------------------
    // 내가 받은 친구 요청
    // -------------------------------------------------------------------------

    List<Friend> findByReceiver(
            User receiver
    );

    // -------------------------------------------------------------------------
    // 내가 받은 요청 중 특정 상태만 조회
    // -------------------------------------------------------------------------

    List<Friend> findByReceiverAndStatus(
            User receiver,
            FriendStatus status
    );

    // -------------------------------------------------------------------------
    // 내가 보낸 요청 중 특정 상태만 조회
    // -------------------------------------------------------------------------

    List<Friend> findByRequesterAndStatus(
            User requester,
            FriendStatus status
    );

    // -------------------------------------------------------------------------
    // 특정 두 사용자의 관계 조회
    // -------------------------------------------------------------------------

    Optional<Friend> findByRequesterAndReceiver(
            User requester,
            User receiver
    );
}