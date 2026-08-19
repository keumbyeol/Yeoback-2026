package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class WishlistDto {

    @Getter
    @NoArgsConstructor
    public static class AddRequest {
        private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION"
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
    }
}
