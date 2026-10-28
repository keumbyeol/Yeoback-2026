package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.UserAccountDto;
import org.example.entity.User;
import org.example.entity.UserAccount;
import org.example.repository.UserAccountRepository;
import org.example.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserAccountService {

    private final UserAccountRepository userAccountRepository;
    private final UserRepository userRepository;
    private final AccountEncryptionService accountEncryptionService;

    // =========================================================
    // 1. 계좌 등록
    // =========================================================

    @Transactional
    public UserAccountDto.AccountResponse createAccount(
            String email,
            UserAccountDto.CreateRequest request
    ) {
        User user = getUserWithLock(email);

        validateAccountInput(
                request.getBankName(),
                request.getAccountNumber(),
                request.getAccountHolder()
        );

        Long userId = user.getUserId();

        // 첫 계좌라면 자동 대표 계좌
        boolean isFirstAccount =
                !userAccountRepository.existsByUser_UserId(userId);

        String encryptedAccountNumber =
                accountEncryptionService.encrypt(
                        request.getAccountNumber().trim()
                );

        UserAccount account = UserAccount.builder()
                .user(user)
                .bankName(request.getBankName().trim())
                .accountNumber(encryptedAccountNumber)
                .accountHolder(request.getAccountHolder().trim())
                .primaryAccount(isFirstAccount)
                .build();

        UserAccount saved = userAccountRepository.save(account);

        return toResponse(saved);
    }

    // =========================================================
    // 2. 계좌 전체 조회
    // =========================================================

    @Transactional(readOnly = true)
    public List<UserAccountDto.AccountResponse> getAccounts(
            String email
    ) {
        User user = getUser(email);

        return userAccountRepository
                .findByUser_UserIdOrderByCreatedAtAscAccountIdAsc(
                        user.getUserId()
                )
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // =========================================================
    // 3. 특정 계좌 조회
    // =========================================================

    @Transactional(readOnly = true)
    public UserAccountDto.AccountResponse getAccount(
            String email,
            Long accountId
    ) {
        User user = getUser(email);

        UserAccount account = getOwnedAccount(
                accountId,
                user.getUserId()
        );

        return toResponse(account);
    }

    // =========================================================
    // 4. 대표 계좌 조회
    // =========================================================

    @Transactional(readOnly = true)
    public UserAccountDto.AccountResponse getPrimaryAccount(
            String email
    ) {
        User user = getUser(email);

        UserAccount account = userAccountRepository
                .findByUser_UserIdAndPrimaryAccountTrue(
                        user.getUserId()
                )
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "등록된 대표 계좌가 없습니다."
                        )
                );

        return toResponse(account);
    }

    // =========================================================
    // 5. 계좌 수정
    // =========================================================

    @Transactional
    public UserAccountDto.AccountResponse updateAccount(
            String email,
            Long accountId,
            UserAccountDto.UpdateRequest request
    ) {
        User user = getUserWithLock(email);

        UserAccount account = getOwnedAccount(
                accountId,
                user.getUserId()
        );

        validateAccountInput(
                request.getBankName(),
                request.getAccountNumber(),
                request.getAccountHolder()
        );

        account.setBankName(
                request.getBankName().trim()
        );

        account.setAccountHolder(
                request.getAccountHolder().trim()
        );

        account.setAccountNumber(
                accountEncryptionService.encrypt(
                        request.getAccountNumber().trim()
                )
        );

        return toResponse(account);
    }

    // =========================================================
    // 6. 대표 계좌 변경
    // =========================================================

    @Transactional
    public UserAccountDto.AccountResponse setPrimaryAccount(
            String email,
            Long accountId
    ) {
        User user = getUserWithLock(email);

        Long userId = user.getUserId();

        UserAccount selectedAccount = getOwnedAccount(
                accountId,
                userId
        );

        List<UserAccount> accounts =
                userAccountRepository
                        .findByUser_UserIdOrderByCreatedAtAscAccountIdAsc(
                                userId
                        );

        // 기존 대표 계좌 해제
        for (UserAccount account : accounts) {
            account.setPrimaryAccount(
                    account.getAccountId().equals(accountId)
            );
        }

        return toResponse(selectedAccount);
    }

    // =========================================================
    // 7. 계좌 삭제
    // =========================================================

    @Transactional
    public void deleteAccount(
            String email,
            Long accountId
    ) {
        User user = getUserWithLock(email);

        Long userId = user.getUserId();

        UserAccount account = getOwnedAccount(
                accountId,
                userId
        );

        boolean wasPrimary = account.isPrimaryAccount();

        userAccountRepository.delete(account);

        // 삭제 후 남은 계좌 조회
        List<UserAccount> remainingAccounts =
                userAccountRepository
                        .findByUser_UserIdOrderByCreatedAtAscAccountIdAsc(
                                userId
                        )
                        .stream()
                        .filter(item ->
                                !item.getAccountId().equals(accountId)
                        )
                        .collect(Collectors.toList());

        // 대표 계좌를 삭제했다면 가장 먼저 등록한 계좌를 대표로 지정
        if (wasPrimary && !remainingAccounts.isEmpty()) {
            remainingAccounts.get(0).setPrimaryAccount(true);
        }
    }

    // =========================================================
    // 내부 공통 메서드
    // =========================================================

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "사용자를 찾을 수 없습니다."
                        )
                );
    }

    private User getUserWithLock(String email) {
        User user = getUser(email);

        return userRepository.findByIdForUpdate(
                        user.getUserId()
                )
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "사용자를 찾을 수 없습니다."
                        )
                );
    }

    private UserAccount getOwnedAccount(
            Long accountId,
            Long userId
    ) {
        return userAccountRepository
                .findByAccountIdAndUser_UserId(
                        accountId,
                        userId
                )
                .orElseThrow(
                        () -> new IllegalArgumentException(
                                "계좌를 찾을 수 없습니다."
                        )
                );
    }

    private void validateAccountInput(
            String bankName,
            String accountNumber,
            String accountHolder
    ) {
        if (bankName == null || bankName.isBlank()) {
            throw new IllegalArgumentException(
                    "은행명을 입력해 주세요."
            );
        }

        if (accountNumber == null || accountNumber.isBlank()) {
            throw new IllegalArgumentException(
                    "계좌번호를 입력해 주세요."
            );
        }

        if (accountHolder == null || accountHolder.isBlank()) {
            throw new IllegalArgumentException(
                    "예금주를 입력해 주세요."
            );
        }
    }

    private UserAccountDto.AccountResponse toResponse(
            UserAccount account
    ) {
        String decryptedAccountNumber =
                accountEncryptionService.decrypt(
                        account.getAccountNumber()
                );

        return UserAccountDto.AccountResponse.builder()
                .accountId(account.getAccountId())
                .bankName(account.getBankName())
                .accountNumber(
                        maskAccountNumber(decryptedAccountNumber)
                )
                .accountHolder(account.getAccountHolder())
                .primaryAccount(account.isPrimaryAccount())
                .createdAt(account.getCreatedAt())
                .updatedAt(account.getUpdatedAt())
                .build();
    }

    private String maskAccountNumber(String accountNumber) {
        if (accountNumber == null || accountNumber.isBlank()) {
            return "";
        }

        if (accountNumber.length() <= 4) {
            return "*".repeat(accountNumber.length());
        }

        int visibleLength = 4;

        return "*".repeat(
                accountNumber.length() - visibleLength
        ) + accountNumber.substring(
                accountNumber.length() - visibleLength
        );
    }
}