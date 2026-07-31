package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AIPlanDto;
import org.example.service.AIPlanService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/travel")
@RequiredArgsConstructor
public class AIPlanController {

    private final AIPlanService aiTravelService;

    @PostMapping("/ai-plan")
    public ResponseEntity<AIPlanDto.Response> createAiTravelPlan(@RequestBody AIPlanDto.Request requestDto) {
        AIPlanDto.Response response = aiTravelService.generatePlan(requestDto);

        if ("error".equals(response.getStatus())) {
            return ResponseEntity.badRequest().body(response);
        }

        return ResponseEntity.ok(response);
    }
}