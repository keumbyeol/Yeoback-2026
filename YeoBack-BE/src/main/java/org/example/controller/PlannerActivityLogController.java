
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.PlannerActivityLogResponse;
import org.example.entity.User;
import org.example.repository.UserRepository;
import org.example.service.PlannerActivityLogService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/planners/{plannerId}/activities")
@RequiredArgsConstructor
public class PlannerActivityLogController {

    private final PlannerActivityLogService activityLogService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;

    private String getEmail(String authHeader) {
        String token = authHeader.substring(7);
        return jwtUtil.extractEmail(token);
    }

    @GetMapping
    public ResponseEntity<List<PlannerActivityLogResponse>> getActivities(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long plannerId,
            @RequestParam(defaultValue = "10") int limit
    ) {
        String email = getEmail(authHeader);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException("사용자를 찾을 수 없습니다.")
                );

        List<PlannerActivityLogResponse> activities =
                activityLogService.getRecentActivities(
                        plannerId,
                        user.getUserId(),
                        limit
                );

        return ResponseEntity.ok(activities);
    }
}
