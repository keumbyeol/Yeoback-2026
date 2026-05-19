package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

public class DestinationDto {

    @Getter
    @AllArgsConstructor
    public static class Response {
        private Long destId;
        private String name;
        private String category;
        private String address;
        private Double latitude;
        private Double longitude;
        private String imageUrl;
    }
}
