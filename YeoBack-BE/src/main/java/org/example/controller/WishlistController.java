package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.WishlistDto;
import org.example.service.WishlistService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistService wishlistService;

    private final JwtUtil jwtUtil;

    private String getEmail(
            String authHeader
    ) {
        String token =
                authHeader.substring(7);

        return jwtUtil.extractEmail(
                token
        );
    }

    @GetMapping
    public ResponseEntity<List<WishlistDto.WishResponse>> getMyWishlist(
            @RequestHeader("Authorization")
            String authHeader
    ) {
        return ResponseEntity.ok(
                wishlistService.getMyWishlist(
                        getEmail(
                                authHeader
                        )
                )
        );
    }

    /**
     * 장소 타입별 찜 수 조회
     *
     * 예:
     * GET /api/wishlist/counts?placeType=PLACE
     */
    @GetMapping("/counts")
    public ResponseEntity<List<WishlistDto.LikeCountResponse>> getLikeCounts(
            @RequestParam
            String placeType
    ) {
        return ResponseEntity.ok(
                wishlistService.getLikeCounts(
                        placeType
                )
        );
    }

    @PostMapping
    public ResponseEntity<WishlistDto.WishResponse> addWish(
            @RequestHeader("Authorization")
            String authHeader,

            @RequestBody
            WishlistDto.AddRequest request
    ) {
        return ResponseEntity.ok(
                wishlistService.addWish(
                        getEmail(
                                authHeader
                        ),
                        request
                )
        );
    }

    @DeleteMapping("/{wishId}")
    public ResponseEntity<String> removeWish(
            @RequestHeader("Authorization")
            String authHeader,

            @PathVariable
            Long wishId
    ) {
        wishlistService.removeWish(
                getEmail(
                        authHeader
                ),
                wishId
        );

        return ResponseEntity.ok(
                "찜 목록에서 삭제되었습니다."
        );
    }
}