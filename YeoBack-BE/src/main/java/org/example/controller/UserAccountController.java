package org.example.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.example.dto.UserAccountDto;
import org.example.service.UserAccountService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/auth/me/accounts")
@RequiredArgsConstructor
public class UserAccountController {

    private final UserAccountService accountService;

    // =========================================================
    // 1. 계좌 등록
    // =========================================================

    @PostMapping
    public ResponseEntity<UserAccountDto.AccountResponse> createAccount(
            Authentication authentication,
            @Valid @RequestBody UserAccountDto.CreateRequest request
    ) {
        return ResponseEntity.ok(
                accountService.createAccount(
                        authentication.getName(),
                        request
                )
        );
    }

    // =========================================================
    // 2. 내 계좌 목록 조회
    // =========================================================

    @GetMapping
    public ResponseEntity<List<UserAccountDto.AccountResponse>> getMyAccounts(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                accountService.getAccounts(
                        authentication.getName()
                )
        );
    }

    // =========================================================
    // 3. 특정 계좌 조회
    // =========================================================

    @GetMapping("/{accountId}")
    public ResponseEntity<UserAccountDto.AccountResponse> getAccount(
            Authentication authentication,
            @PathVariable Long accountId
    ) {
        return ResponseEntity.ok(
                accountService.getAccount(
                        authentication.getName(),
                        accountId
                )
        );
    }

    // =========================================================
    // 4. 대표 계좌 조회
    // =========================================================

    @GetMapping("/primary")
    public ResponseEntity<UserAccountDto.AccountResponse> getPrimaryAccount(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                accountService.getPrimaryAccount(
                        authentication.getName()
                )
        );
    }

    // =========================================================
    // 5. 계좌 수정
    // =========================================================

    @PutMapping("/{accountId}")
    public ResponseEntity<UserAccountDto.AccountResponse> updateAccount(
            Authentication authentication,
            @PathVariable Long accountId,
            @Valid @RequestBody UserAccountDto.UpdateRequest request
    ) {
        return ResponseEntity.ok(
                accountService.updateAccount(
                        authentication.getName(),
                        accountId,
                        request
                )
        );
    }

    // =========================================================
    // 6. 대표 계좌 설정
    // =========================================================

    @PatchMapping("/{accountId}/primary")
    public ResponseEntity<UserAccountDto.AccountResponse> setPrimaryAccount(
            Authentication authentication,
            @PathVariable Long accountId
    ) {
        return ResponseEntity.ok(
                accountService.setPrimaryAccount(
                        authentication.getName(),
                        accountId
                )
        );
    }

    // =========================================================
    // 7. 계좌 삭제
    // =========================================================

    @DeleteMapping("/{accountId}")
    public ResponseEntity<Void> deleteAccount(
            Authentication authentication,
            @PathVariable Long accountId
    ) {
        accountService.deleteAccount(
                authentication.getName(),
                accountId
        );

        return ResponseEntity.noContent().build();
    }
}