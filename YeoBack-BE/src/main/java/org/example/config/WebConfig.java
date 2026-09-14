package org.example.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class WebConfig
        implements WebMvcConfigurer {

    private final Path imageUploadDirectory;

    public WebConfig(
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

    @Override
    public void addResourceHandlers(
            ResourceHandlerRegistry registry
    ) {

        String resourceLocation =
                imageUploadDirectory
                        .toUri()
                        .toString();

        registry
                .addResourceHandler(
                        "/uploads/planner-images/**"
                )
                .addResourceLocations(
                        resourceLocation
                );
    }
}