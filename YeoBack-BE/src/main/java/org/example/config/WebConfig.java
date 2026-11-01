package org.example.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final Path plannerImageUploadDirectory;
    private final Path profileImageUploadDirectory;
    private final Path challengeImageUploadDirectory;

    public WebConfig(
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

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry
    ) {

        /*
         * 플래너 이미지
         * GET /uploads/planner-images/{fileName}
         */
        registry
                .addResourceHandler(
                        "/uploads/planner-images/**"
                )
                .addResourceLocations(
                        plannerImageUploadDirectory
                                .toUri()
                                .toString()
                );

        /*
         * 프로필 이미지
         * GET /uploads/profile-images/{fileName}
         */
        registry
                .addResourceHandler(
                        "/uploads/profile-images/**"
                )
                .addResourceLocations(
                        profileImageUploadDirectory
                                .toUri()
                                .toString()
                );

        /*
         * 챌린지 인증 이미지
         * GET /uploads/challenge-images/{fileName}
         */
        registry
                .addResourceHandler(
                        "/uploads/challenge-images/**"
                )
                .addResourceLocations(
                        challengeImageUploadDirectory
                                .toUri()
                                .toString()
                );
    }
}