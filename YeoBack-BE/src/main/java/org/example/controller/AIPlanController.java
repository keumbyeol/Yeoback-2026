package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.TravelDto;
import org.example.service.AIPlanService;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIPlanController {

    private final AIPlanService aiPlanService;

    // AI 일정 생성 (Python 서버 호출)
    @PostMapping("/generate-plan")
    public ResponseEntity<TravelDto.AiPlanResponse> generateAiPlan(
            @RequestBody TravelDto.AiPlanRequest requestDto) {
        RestTemplate restTemplate = new RestTemplate();
        String pythonUrl = "http://localhost:8000/api/ai/generate-plan";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<TravelDto.AiPlanRequest> entity = new HttpEntity<>(requestDto, headers);

        ResponseEntity<TravelDto.AiPlanResponse> response = restTemplate.postForEntity(
                pythonUrl,
                entity,
                TravelDto.AiPlanResponse.class
        );

        return ResponseEntity.ok(response.getBody());
    }

    // AI 일정 생성 후 DB 저장
    @PostMapping("/generate-and-save/{travelId}")
    public ResponseEntity<List<TravelDto.AiDetailResponse>> generateAndSave(
            @PathVariable Long travelId,
            @RequestBody TravelDto.AiPlanRequest requestDto) {
        RestTemplate restTemplate = new RestTemplate();
        String pythonUrl = "http://localhost:8000/api/ai/generate-plan";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<TravelDto.AiPlanRequest> entity = new HttpEntity<>(requestDto, headers);

        ResponseEntity<TravelDto.AiPlanResponse> response = restTemplate.postForEntity(
                pythonUrl,
                entity,
                TravelDto.AiPlanResponse.class
        );

        // DB 저장
        aiPlanService.saveAiPlanToTravel(travelId, response.getBody());

        // 저장된 결과 반환
        return ResponseEntity.ok(aiPlanService.getAiDetails(travelId));
    }

    // 저장된 AI 일정 조회
    @GetMapping("/details/{travelId}")
    public ResponseEntity<List<TravelDto.AiDetailResponse>> getAiDetails(
            @PathVariable Long travelId) {
        return ResponseEntity.ok(aiPlanService.getAiDetails(travelId));
    }
}
