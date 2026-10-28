package org.example.service;

import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Service
public class TossDeepLinkService {

    private static final Map<String, String> BANK_NAMES = Map.ofEntries(
            Map.entry("KB국민은행", "국민"),
            Map.entry("국민은행", "국민"),
            Map.entry("신한은행", "신한"),
            Map.entry("우리은행", "우리"),
            Map.entry("하나은행", "하나"),
            Map.entry("NH농협은행", "농협"),
            Map.entry("농협은행", "농협"),
            Map.entry("IBK기업은행", "기업"),
            Map.entry("기업은행", "기업"),
            Map.entry("카카오뱅크", "카카오"),
            Map.entry("토스뱅크", "토스뱅크"),
            Map.entry("부산은행", "부산"),
            Map.entry("대구은행", "대구"),
            Map.entry("SC제일은행", "SC제일"),
            Map.entry("우체국", "우체국"),
            Map.entry("새마을금고", "새마을"),
            Map.entry("신협", "신협"),
            Map.entry("수협은행", "수협")
    );

    public String createTransferLink(
            String bankName,
            String accountNumber,
            long amount
    ) {
        if (bankName == null || bankName.isBlank()) {
            throw new IllegalArgumentException("은행을 선택해 주세요.");
        }

        if (accountNumber == null) {
            throw new IllegalArgumentException("계좌번호를 입력해 주세요.");
        }

        if (amount <= 0) {
            throw new IllegalArgumentException("송금 금액은 0원보다 커야 합니다.");
        }

        String tossBankName = BANK_NAMES.get(bankName);

        if (tossBankName == null) {
            throw new IllegalArgumentException(
                    "지원하지 않는 은행입니다: " + bankName
            );
        }

        String cleanAccountNumber =
                accountNumber.replaceAll("[\\s-]", "");

        if (!cleanAccountNumber.matches("\\d{8,20}")) {
            throw new IllegalArgumentException(
                    "계좌번호는 숫자 8~20자리여야 합니다."
            );
        }

        return "supertoss://send"
                + "?bank=" + encode(tossBankName)
                + "&accountNo=" + encode(cleanAccountNumber)
                + "&amount=" + amount;
    }

    private String encode(String value) {
        return URLEncoder.encode(
                value,
                StandardCharsets.UTF_8
        );
    }
}