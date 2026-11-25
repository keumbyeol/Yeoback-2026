package org.example.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

@Service
public class ImageUploadService {

    private static final long MAX_IMAGE_SIZE = 10L * 1024 * 1024;

    private static final Map<String, String> EXTENSION_BY_CONTENT_TYPE =
            Map.of(
                    "image/jpeg", ".jpg",
                    "image/png", ".png",
                    "image/webp", ".webp",
                    "image/gif", ".gif"
            );

    private final Path plannerImageUploadDirectory;
    private final Path profileImageUploadDirectory;
    private final Path challengeImageUploadDirectory;

    public ImageUploadService(
            @Value("${app.upload.image-dir:uploads/planner-images}")
            String plannerImageUploadDirectory,

            @Value("${app.upload.profile-image-dir:uploads/profile-images}")
            String profileImageUploadDirectory,

            @Value("${app.upload.challenge-image-dir:uploads/challenge-images}")
            String challengeImageUploadDirectory
    ) {
        this.plannerImageUploadDirectory =
                Paths.get(plannerImageUploadDirectory)
                        .toAbsolutePath()
                        .normalize();

        this.profileImageUploadDirectory =
                Paths.get(profileImageUploadDirectory)
                        .toAbsolutePath()
                        .normalize();

        this.challengeImageUploadDirectory =
                Paths.get(challengeImageUploadDirectory)
                        .toAbsolutePath()
                        .normalize();
    }

    /**
     * 플래너 이미지 저장
     */
    public String savePlannerImage(MultipartFile file) {
        return saveImage(file, plannerImageUploadDirectory);
    }

    /**
     * 프로필 이미지 저장
     */
    public String saveProfileImage(MultipartFile file) {
        return saveImage(file, profileImageUploadDirectory);
    }

    /**
     * 챌린지 사진 인증 이미지 저장
     */
    public String saveChallengeImage(MultipartFile file) {
        return saveImage(file, challengeImageUploadDirectory);
    }

    /**
     * 공통 이미지 저장 처리
     */
    private String saveImage(
            MultipartFile file,
            Path uploadDirectory
    ) {
        validate(file);

        String extension =
                EXTENSION_BY_CONTENT_TYPE.get(file.getContentType());

        String storedFileName =
                UUID.randomUUID() + extension;

        try {
            Files.createDirectories(uploadDirectory);

            Path target = uploadDirectory
                    .resolve(storedFileName)
                    .normalize();

            if (!target.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "잘못된 이미지 저장 경로입니다."
                );
            }

            try (InputStream inputStream = file.getInputStream()) {
                Files.copy(
                        inputStream,
                        target,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }

            return storedFileName;

        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "이미지 저장에 실패했습니다.",
                    e
            );
        }
    }

    /**
     * 이미지 파일 검증
     */
    private void validate(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "업로드할 이미지가 없습니다."
            );
        }

        if (file.getSize() > MAX_IMAGE_SIZE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "이미지 크기는 10MB를 초과할 수 없습니다."
            );
        }

        String contentType = file.getContentType();

        if (
                contentType == null ||
                        !EXTENSION_BY_CONTENT_TYPE.containsKey(contentType)
        ) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지원하지 않는 이미지 형식입니다. JPG, PNG, WEBP, GIF만 업로드할 수 있습니다."
            );
        }
    }
}