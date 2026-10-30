package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.PlannerChatDto;
import org.example.service.PlannerChatService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/planners")
@RequiredArgsConstructor
public class PlannerChatController {
    private final PlannerChatService plannerChatService;
    private final JwtUtil jwtUtil;

    private String getEmail(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")
                || authorization.length() <= 7) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Bearer 토큰이 필요합니다.");
        }
        return jwtUtil.extractEmail(authorization.substring(7));
    }

    @PostMapping("/{plannerId}/ai/chat")
    public ResponseEntity<PlannerChatDto.Response> chat(
            @RequestHeader("Authorization") String authorization,
            @PathVariable Long plannerId,
            @RequestBody PlannerChatDto.Request request) {
        return ResponseEntity.ok(plannerChatService.chat(plannerId, getEmail(authorization), request));
    }

    @PostMapping("/{plannerId}/ai/apply")
    public ResponseEntity<PlannerChatDto.ApplyResponse> apply(
            @RequestHeader("Authorization") String authorization,
            @PathVariable Long plannerId,
            @RequestBody PlannerChatDto.ApplyRequest request) {
        return ResponseEntity.ok(plannerChatService.apply(plannerId, getEmail(authorization), request));
    }
}
