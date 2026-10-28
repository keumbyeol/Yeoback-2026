package org.example.controller;

import lombok.RequiredArgsConstructor;

import org.example.dto.TransferRecipientAccountDto;
import org.example.service.TransferRecipientAccountService;

import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;

import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/planners/{plannerId}/transfers")
@RequiredArgsConstructor
public class TransferRecipientAccountController {

    private final TransferRecipientAccountService
            transferRecipientAccountService;

    @GetMapping("/{transferId}/recipient-account")
    public ResponseEntity<TransferRecipientAccountDto> getRecipientAccount(
            Authentication authentication,
            @PathVariable Long plannerId,
            @PathVariable Long transferId
    ) {

        TransferRecipientAccountDto response =
                transferRecipientAccountService.getRecipientAccount(
                        authentication.getName(),
                        plannerId,
                        transferId
                );

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(response);
    }
}