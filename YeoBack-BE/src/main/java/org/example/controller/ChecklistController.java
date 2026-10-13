package org.example.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.ChecklistDto;
import org.example.service.ChecklistService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/planners/{plannerId}/checklist")
@RequiredArgsConstructor
public class ChecklistController {
    private final ChecklistService checklistService;
    private final JwtUtil jwtUtil;

    private String email(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer "))
            throw new IllegalArgumentException("Bearer 토큰이 필요합니다.");
        return jwtUtil.extractEmail(authorization.substring(7));
    }

    @GetMapping
    public ResponseEntity<List<ChecklistDto.Response>> getItems(
            @PathVariable Long plannerId, @RequestHeader("Authorization") String authorization) {
        return ResponseEntity.ok(checklistService.getItems(plannerId, email(authorization)));
    }

    @PostMapping
    public ResponseEntity<ChecklistDto.Response> addItem(
            @PathVariable Long plannerId, @RequestHeader("Authorization") String authorization,
            @Valid @RequestBody ChecklistDto.CreateRequest request) {
        return ResponseEntity.ok(checklistService.addItem(plannerId, email(authorization), request));
    }

    @PatchMapping("/{checklistId}")
    public ResponseEntity<ChecklistDto.Response> updateItem(
            @PathVariable Long plannerId, @PathVariable Long checklistId,
            @RequestHeader("Authorization") String authorization,
            @RequestBody ChecklistDto.UpdateRequest request) {
        return ResponseEntity.ok(checklistService.updateItem(plannerId, checklistId, email(authorization), request));
    }

    @DeleteMapping("/{checklistId}")
    public ResponseEntity<Void> deleteItem(
            @PathVariable Long plannerId, @PathVariable Long checklistId,
            @RequestHeader("Authorization") String authorization) {
        checklistService.deleteItem(plannerId, checklistId, email(authorization));
        return ResponseEntity.noContent().build();
    }
}
