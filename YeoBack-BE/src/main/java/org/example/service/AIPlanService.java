package org.example.service;

import org.example.dto.AIPlanDto;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class AIPlanService {

    // 파이썬 FastAPI 서버 주소 (로컬 기준)
    private final String PYTHON_AI_SERVER_URL = "http://localhost:8001/api/ai/generate-plan";

    public AIPlanDto.Response generatePlan(AIPlanDto.Request requestDto) {
        RestTemplate restTemplate = new RestTemplate();

        try {
            // 파이썬 서버로 POST 요청 전송
            ResponseEntity<AIPlanDto.Response> response = restTemplate.postForEntity(
                    PYTHON_AI_SERVER_URL,
                    requestDto,
                    AIPlanDto.Response.class
            );

            return response.getBody();
        } catch (Exception e) {
            // 예외 발생 시 에러 상태 응답 객체 구성
            e.printStackTrace();
            AIPlanDto.Response errorResponse = new AIPlanDto.Response();
            errorResponse.setStatus("error");
            // 만약 Response에 message 필드가 없다면 status나 로그로 처리하거나, DTO에 message 필드를 추가하셔도 좋습니다.
            return errorResponse;
        }
    }
}