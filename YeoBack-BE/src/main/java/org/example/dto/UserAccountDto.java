package org.example.dto;

import lombok.*;

import java.time.LocalDateTime;

public class UserAccountDto {

    // 계좌 등록 요청
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateRequest {

        private String bankName;

        private String accountNumber;

        private String accountHolder;
    }

    // 계좌 수정 요청
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateRequest {

        private String bankName;

        private String accountNumber;

        private String accountHolder;
    }

    // 계좌 조회 응답
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class AccountResponse {

        private Long accountId;

        private String bankName;

        // 마스킹된 계좌번호
        private String accountNumber;

        private String accountHolder;

        private boolean primaryAccount;

        private LocalDateTime createdAt;

        private LocalDateTime updatedAt;
    }
}