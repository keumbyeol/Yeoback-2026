package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

public class ImageUploadDto {

    @Getter
    @AllArgsConstructor
    public static class ImageUploadResponse {

        private String imageUrl;
    }
}