package org.example.service;

import org.example.dto.AIPlanDto;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;

@Service
public class AIPlanService {

    // =====================================================
    // Python FastAPI 서버 주소
    // =====================================================

    private static final String PYTHON_AI_BASE_URL =
            "http://localhost:8001/api/ai";

    private static final String GENERATE_PLAN_URL =
            PYTHON_AI_BASE_URL + "/generate-plan";

    private static final String REGIONS_URL =
            PYTHON_AI_BASE_URL + "/regions";


    // =====================================================
    // AI 일정 생성
    // =====================================================

    public AIPlanDto.Response generatePlan(
            AIPlanDto.Request requestDto
    ) {

        RestTemplate restTemplate =
                new RestTemplate();

        try {

            System.out.println(
                    "🤖 Python AI 일정 생성 요청"
            );

            System.out.println(
                    "지역: " + requestDto.getPlace()
                            + ", 기간: "
                            + requestDto.getDuration()
                            + "일"
            );


            ResponseEntity<AIPlanDto.Response> response =
                    restTemplate.postForEntity(
                            GENERATE_PLAN_URL,
                            requestDto,
                            AIPlanDto.Response.class
                    );


            AIPlanDto.Response body =
                    response.getBody();


            if (body == null) {

                AIPlanDto.Response errorResponse =
                        new AIPlanDto.Response();

                errorResponse.setStatus("error");

                errorResponse.setMessage(
                        "Python AI 서버 응답이 비어 있습니다."
                );

                errorResponse.setRecommendedDetails(
                        new ArrayList<>()
                );

                return errorResponse;
            }


            System.out.println(
                    "✅ Python AI 일정 응답 수신"
            );

            System.out.println(
                    "상태: " + body.getStatus()
            );


            if (
                    body.getRecommendedDetails() != null
            ) {

                System.out.println(
                        "추천 일정 개수: "
                                + body
                                .getRecommendedDetails()
                                .size()
                );
            }


            return body;

        } catch (Exception e) {

            System.err.println(
                    "❌ Python AI 일정 생성 호출 실패"
            );

            e.printStackTrace();


            AIPlanDto.Response errorResponse =
                    new AIPlanDto.Response();

            errorResponse.setStatus("error");

            errorResponse.setMessage(
                    "Python AI 서버 호출에 실패했습니다: "
                            + e.getMessage()
            );

            errorResponse.setRecommendedDetails(
                    new ArrayList<>()
            );

            return errorResponse;
        }
    }


    // =====================================================
    // AI 사용 가능 지역 목록 조회
    // =====================================================

    public AIPlanDto.RegionResponse getAvailableRegions() {

        RestTemplate restTemplate =
                new RestTemplate();

        try {

            System.out.println(
                    "📍 Python AI 지역 목록 요청"
            );


            ResponseEntity<AIPlanDto.RegionResponse> response =
                    restTemplate.getForEntity(
                            REGIONS_URL,
                            AIPlanDto.RegionResponse.class
                    );


            AIPlanDto.RegionResponse body =
                    response.getBody();


            if (body == null) {

                AIPlanDto.RegionResponse errorResponse =
                        new AIPlanDto.RegionResponse();

                errorResponse.setStatus("error");

                errorResponse.setRegions(
                        new ArrayList<>()
                );

                errorResponse.setMessage(
                        "Python AI 서버의 지역 목록 응답이 비어 있습니다."
                );

                return errorResponse;
            }


            System.out.println(
                    "✅ AI 지역 목록 수신: "
                            + (
                            body.getRegions() != null
                                    ? body.getRegions().size()
                                    : 0
                    )
                            + "개"
            );


            return body;

        } catch (Exception e) {

            System.err.println(
                    "❌ Python AI 지역 목록 호출 실패"
            );

            e.printStackTrace();


            AIPlanDto.RegionResponse errorResponse =
                    new AIPlanDto.RegionResponse();

            errorResponse.setStatus("error");

            errorResponse.setRegions(
                    new ArrayList<>()
            );

            errorResponse.setMessage(
                    "Python AI 서버의 지역 목록을 불러오지 못했습니다: "
                            + e.getMessage()
            );

            return errorResponse;
        }
    }
}