package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.TravelDto;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AIPlanController {

    @PostMapping("/generate-plan")
    public ResponseEntity<TravelDto.AiPlanResponse> generateAiPlan(
                @RequestBody TravelDto.AiPlanRequest requestDto){
        RestTemplate restTemplate = new RestTemplate();
        String pythonUrl = "http://localhost:8000/api/ai/generate-plan";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<TravelDto.AiPlanRequest> entity = new HttpEntity<>(requestDto, headers);

        //파이썬으로 요청 전송
        ResponseEntity<TravelDto.AiPlanResponse> response = restTemplate.postForEntity(
                pythonUrl,
                entity,
                TravelDto.AiPlanResponse.class
        );

        return ResponseEntity.ok(response.getBody());
    }
}
