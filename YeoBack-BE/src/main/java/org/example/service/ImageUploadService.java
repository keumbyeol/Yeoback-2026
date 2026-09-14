package org.example.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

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

    private static final Map<String, String> EXTENSION_BY_CONTENT_TYPE =
            Map.of(
                    "image/jpeg", ".jpg",
                    "image/png", ".png",
                    "image/webp", ".webp",
                    "image/gif", ".gif"
            );

    private final Path imageUploadDirectory;

    public ImageUploadService(
            @Value(
                    "${app.upload.image-dir:uploads/planner-images}"
            )
            String imageUploadDirectory
    ) {
        this.imageUploadDirectory =
                Paths.get(imageUploadDirectory)
                        .toAbsolutePath()
                        .normalize();
    }

    public String saveImage(
            MultipartFile file
    ) {
        validate(file);

        String contentType =
                file.getContentType();

        String extension =
                EXTENSION_BY_CONTENT_TYPE.get(
                        contentType
                );

        String storedFileName =
                UUID.randomUUID()
                        + extension;

        try {
            Files.createDirectories(
                    imageUploadDirectory
            );

            Path target =
                    imageUploadDirectory
                            .resolve(storedFileName)
                            .normalize();

            if (
                    !target.startsWith(
                            imageUploadDirectory
                    )
            ) {
                throw new RuntimeException(
                        "잘못된 이미지 저장 경로입니다."
                );
            }

            try (
                    InputStream inputStream =
                            file.getInputStream()
            ) {
                Files.copy(
                        inputStream,
                        target,
                        StandardCopyOption.REPLACE_EXISTING
                );
            }

            return storedFileName;

        } catch (IOException e) {

            throw new RuntimeException(
                    "이미지 저장에 실패했습니다.",
                    e
            );
        }
    }

    private void validate(
            MultipartFile file
    ) {
        if (
                file == null ||
                        file.isEmpty()
        ) {
            throw new RuntimeException(
                    "업로드할 이미지가 없습니다."
            );
        }

        String contentType =
                file.getContentType();

        if (
                contentType == null ||
                        !EXTENSION_BY_CONTENT_TYPE
                                .containsKey(contentType)
        ) {
            throw new RuntimeException(
                    "지원하지 않는 이미지 형식입니다. " +
                            "JPG, PNG, WEBP, GIF만 업로드할 수 있습니다."
            );
        }
    }
}