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


    // =====================================================
    // AI 일정 생성
    //
    // React Native
    //     ↓
    // Spring Boot
    //     ↓
    // Python FastAPI
    //     ↓
    // Gemini
    // =====================================================

    @PostMapping("/ai-plan")
    public ResponseEntity<AIPlanDto.Response>
    createAiTravelPlan(
            @RequestBody
            AIPlanDto.Request requestDto
    ) {

        AIPlanDto.Response response =
                aiTravelService.generatePlan(
                        requestDto
                );


        if (
                response == null
                        || "error".equals(
                        response.getStatus()
                )
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        return ResponseEntity.ok(
                response
        );
    }


    // =====================================================
    // AI 여행 가능 지역 조회
    //
    // React Native
    //     ↓
    // GET /api/travel/ai-regions
    //     ↓
    // Spring Boot
    //     ↓
    // GET /api/ai/regions
    //     ↓
    // Python
    //     ↓
    // DB places / restaurants / accommodations
    // =====================================================

    @GetMapping("/ai-regions")
    public ResponseEntity<AIPlanDto.RegionResponse>
    getAvailableRegions() {

        AIPlanDto.RegionResponse response =
                aiTravelService.getAvailableRegions();


        if (
                response == null
                        || "error".equals(
                        response.getStatus()
                )
        ) {

            return ResponseEntity
                    .badRequest()
                    .body(response);
        }


        return ResponseEntity.ok(
                response
        );
    }
}