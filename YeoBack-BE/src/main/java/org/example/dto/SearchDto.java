package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

public class SearchDto {

    @Getter
    @AllArgsConstructor
    public static class Response {

        private String type;
        // PLACE / RESTAURANT / ACCOMMODATION

        private Long id;
        // 각 테이블 PK

        private String name;

        private String category;

        private String address;

        private Double latitude;

        private Double longitude;

        private String imageUrl;

        /**
         * 찜 수
         *
         * popular 정렬에도 사용하고,
         * 프론트에서 필요하면 표시 가능
         */
        private Long likeCount;
    }
}