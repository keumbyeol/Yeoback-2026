package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.FriendDto;
import org.example.service.FriendService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/friends")
@RequiredArgsConstructor
public class FriendController {

    private final FriendService friendService;
    private final JwtUtil jwtUtil;


    private String getEmail(
            String authHeader
    ) {
        if (
                authHeader == null ||
                        !authHeader.startsWith("Bearer ")
        ) {
            throw new RuntimeException(
                    "인증 토큰이 없습니다."
            );
        }

        String token =
                authHeader.substring(7);

        return jwtUtil.extractEmail(token);
    }


    // -------------------------------------------------------------------------
    // 친구 요청 보내기
    // POST /api/friends
    // -------------------------------------------------------------------------

    @PostMapping
    public ResponseEntity<FriendDto.Response> sendRequest(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody FriendDto.Request request
    ) {
        return ResponseEntity.ok(
                friendService.sendRequest(
                        getEmail(authHeader),
                        request
                )
        );
    }


    // -------------------------------------------------------------------------
    // 친구 목록
    // GET /api/friends
    // -------------------------------------------------------------------------

    @GetMapping
    public ResponseEntity<List<FriendDto.Response>> getFriends(
            @RequestHeader("Authorization") String authHeader
    ) {
        return ResponseEntity.ok(
                friendService.getFriends(
                        getEmail(authHeader)
                )
        );
    }


    // -------------------------------------------------------------------------
    // 받은 친구 요청
    // GET /api/friends/requests/received
    // -------------------------------------------------------------------------

    @GetMapping("/requests/received")
    public ResponseEntity<List<FriendDto.Response>> getReceivedRequests(
            @RequestHeader("Authorization") String authHeader
    ) {
        return ResponseEntity.ok(
                friendService.getReceivedRequests(
                        getEmail(authHeader)
                )
        );
    }


    // -------------------------------------------------------------------------
    // 보낸 친구 요청
    // GET /api/friends/requests/sent
    // -------------------------------------------------------------------------

    @GetMapping("/requests/sent")
    public ResponseEntity<List<FriendDto.Response>> getSentRequests(
            @RequestHeader("Authorization") String authHeader
    ) {
        return ResponseEntity.ok(
                friendService.getSentRequests(
                        getEmail(authHeader)
                )
        );
    }


    // -------------------------------------------------------------------------
    // 친구 요청 수락
    // PATCH /api/friends/{friendId}/accept
    // -------------------------------------------------------------------------

    @PatchMapping("/{friendId}/accept")
    public ResponseEntity<FriendDto.Response> acceptRequest(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendId
    ) {
        return ResponseEntity.ok(
                friendService.acceptRequest(
                        getEmail(authHeader),
                        friendId
                )
        );
    }


    // -------------------------------------------------------------------------
    // 친구 요청 거절
    // PATCH /api/friends/{friendId}/reject
    // -------------------------------------------------------------------------

    @PatchMapping("/{friendId}/reject")
    public ResponseEntity<String> rejectRequest(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendId
    ) {
        friendService.rejectRequest(
                getEmail(authHeader),
                friendId
        );

        return ResponseEntity.ok(
                "친구 요청을 거절했습니다."
        );
    }


    // -------------------------------------------------------------------------
    // 친구 삭제
    // DELETE /api/friends/{friendId}
    // -------------------------------------------------------------------------

    @DeleteMapping("/{friendId}")
    public ResponseEntity<String> deleteFriend(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long friendId
    ) {
        friendService.deleteFriend(
                getEmail(authHeader),
                friendId
        );

        return ResponseEntity.ok(
                "친구를 삭제했습니다."
        );
    }
}