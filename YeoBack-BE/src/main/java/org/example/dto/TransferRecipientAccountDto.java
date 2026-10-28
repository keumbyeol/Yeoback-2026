package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TransferRecipientAccountDto {

    private String bankName;
    private String accountNumber;
    private String accountHolder;
    private Long amount;
}