
package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import org.example.entity.User;
import org.example.entity.UserRole;
import org.springframework.data.domain.Page;

import java.time.LocalDateTime;
import java.util.List;

public class AdminUserDto {

    @Getter
    @Builder
    @AllArgsConstructor
    public static class Item {
        private Long userId;
        private String email;
        private String nickname;
        private UserRole role;
        private LocalDateTime createdAt;

        public static Item from(User user) {
            return Item.builder()
                    .userId(user.getUserId())
                    .email(user.getEmail())
                    .nickname(user.getNickname())
                    .role(user.getRole())
                    .createdAt(user.getCreatedAt())
                    .build();
        }
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class PageResponse {
        private List<Item> content;
        private long totalElements;
        private int page;
        private int size;
        private int totalPages;

        public static PageResponse from(Page<User> users) {
            return PageResponse.builder()
                    .content(users.getContent().stream()
                            .map(Item::from)
                            .toList())
                    .totalElements(users.getTotalElements())
                    .page(users.getNumber())
                    .size(users.getSize())
                    .totalPages(users.getTotalPages())
                    .build();
        }
    }

    @Getter
    @Builder
    @AllArgsConstructor
    public static class DetailResponse {
        private Long userId;
        private String email;
        private String nickname;
        private String profileImage;
        private UserRole role;
        private LocalDateTime createdAt;

        public static DetailResponse from(User user) {
            return DetailResponse.builder()
                    .userId(user.getUserId())
                    .email(user.getEmail())
                    .nickname(user.getNickname())
                    .profileImage(user.getProfileImage())
                    .role(user.getRole())
                    .createdAt(user.getCreatedAt())
                    .build();
        }
    }
}
