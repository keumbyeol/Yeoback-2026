package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.ImageUploadDto;
import org.example.service.ImageUploadService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

@RestController
@RequestMapping("/api/uploads")
@RequiredArgsConstructor
public class ImageUploadController {

    private final ImageUploadService imageUploadService;

    /**
     * POST /api/uploads/images
     *
     * Content-Type:
     * multipart/form-data
     *
     * field:
     * file
     */
    @PostMapping(
            value = "/images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<
            ImageUploadDto.ImageUploadResponse
            > uploadImage(
            @RequestParam("file")
            MultipartFile file
    ) {

        String fileName =
                imageUploadService.saveImage(
                        file
                );

        String imageUrl =
                ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path(
                                "/uploads/planner-images/"
                        )
                        .path(fileName)
                        .toUriString();

        return ResponseEntity.ok(
                new ImageUploadDto.ImageUploadResponse(
                        imageUrl
                )
        );
    }
}