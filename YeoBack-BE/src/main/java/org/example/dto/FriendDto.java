package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

public class FriendDto {

    /**
     * 친구 요청 보내기
     *
     * 로그인한 사용자가 requester가 되므로
     * 상대방 이메일만 전달하면 된다.
     */
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Request {

        private String receiverEmail;
    }


    /**
     * 친구 요청 / 친구 목록 응답
     */
    @Getter
    @AllArgsConstructor
    public static class Response {

        private Long friendId;

        // 상대방 사용자 정보
        private String email;
        private String nickname;
        private String profileImage;

        // PENDING / ACCEPTED / REJECTED
        private String status;

        // 내가 보낸 요청인지 여부
        private boolean sentByMe;

        private LocalDateTime createdAt;
    }
}