package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class WishlistDto {

    @Getter
    @NoArgsConstructor
    public static class AddRequest {

        private String placeType;

        private Long placeId;
    }


    @Getter
    @AllArgsConstructor
    public static class WishResponse {

        private Long wishId;

        private String placeType;

        private Long placeId;

        private String placeName;

        private String placeAddress;

        private Double latitude;

        private Double longitude;

        // 장소 이미지
        private String imageUrl;

        // 해당 장소 전체 찜 수
        private Long likeCount;
    }


    /**
     * 장소별 찜 개수 응답
     *
     * 예:
     * {
     *   "placeId": 10,
     *   "likeCount": 23
     * }
     */
    @Getter
    @AllArgsConstructor
    public static class LikeCountResponse {

        private Long placeId;

        private Long likeCount;
    }
}