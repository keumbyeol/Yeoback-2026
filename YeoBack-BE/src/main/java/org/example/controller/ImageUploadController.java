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
     * 플래너 이미지 업로드
     *
     * POST /api/uploads/images
     * Content-Type: multipart/form-data
     * field: file
     */
    @PostMapping(
            value = "/images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ImageUploadDto.ImageUploadResponse> uploadImage(
            @RequestParam("file") MultipartFile file
    ) {
        String fileName =
                imageUploadService.savePlannerImage(file);

        String imageUrl =
                ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path("/uploads/planner-images/")
                        .path(fileName)
                        .toUriString();

        return ResponseEntity.ok(
                new ImageUploadDto.ImageUploadResponse(imageUrl)
        );
    }

    /**
     * 프로필 이미지 업로드
     *
     * POST /api/uploads/profile-images
     * Content-Type: multipart/form-data
     * field: file
     */
    @PostMapping(
            value = "/profile-images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ImageUploadDto.ImageUploadResponse> uploadProfileImage(
            @RequestParam("file") MultipartFile file
    ) {
        String fileName =
                imageUploadService.saveProfileImage(file);

        String imageUrl =
                ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path("/uploads/profile-images/")
                        .path(fileName)
                        .toUriString();

        return ResponseEntity.ok(
                new ImageUploadDto.ImageUploadResponse(imageUrl)
        );
    }

    /**
     * 챌린지 사진 인증 이미지 업로드
     *
     * POST /api/uploads/challenge-images
     * Content-Type: multipart/form-data
     * field: file
     */
    @PostMapping(
            value = "/challenge-images",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ImageUploadDto.ImageUploadResponse> uploadChallengeImage(
            @RequestParam("file") MultipartFile file
    ) {
        String fileName =
                imageUploadService.saveChallengeImage(file);

        String imageUrl =
                ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path("/uploads/challenge-images/")
                        .path(fileName)
                        .toUriString();

        return ResponseEntity.ok(
                new ImageUploadDto.ImageUploadResponse(imageUrl)
        );
    }
}