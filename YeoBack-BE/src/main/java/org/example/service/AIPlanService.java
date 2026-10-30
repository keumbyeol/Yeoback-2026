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
    //
    // React
    //   ↓
    // Spring Boot
    //   ↓
    // Python FastAPI
    //   ↓
    // Gemini
    // =====================================================

    public AIPlanDto.Response generatePlan(
            AIPlanDto.Request requestDto
    ) {

        RestTemplate restTemplate = new RestTemplate();

        // -------------------------------------------------
        // 1. 요청 데이터 검증
        // -------------------------------------------------

        if (requestDto == null
                || requestDto.getPlace() == null
                || requestDto.getPlace().isBlank()) {

            return createErrorResponse(
                    "여행 장소를 입력해주세요."
            );
        }

        if (requestDto.getDuration() < 1) {

            return createErrorResponse(
                    "여행 기간은 최소 1일 이상이어야 합니다."
            );
        }

        // -------------------------------------------------
        // 2. Python AI 서버 호출
        // -------------------------------------------------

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

            System.out.println(
                    "테마: " + requestDto.getThemes()
            );

            // AIPlanDto.Request에는
            // place, duration, themes만 존재하므로
            // 해당 세 가지 값만 JSON으로 전달됨

            ResponseEntity<AIPlanDto.Response> response =
                    restTemplate.postForEntity(
                            GENERATE_PLAN_URL,
                            requestDto,
                            AIPlanDto.Response.class
                    );

            // -------------------------------------------------
            // 3. Python 응답 확인
            // -------------------------------------------------

            AIPlanDto.Response body =
                    response.getBody();

            if (body == null) {

                return createErrorResponse(
                        "Python AI 서버 응답이 비어 있습니다."
                );
            }

            System.out.println(
                    "✅ Python AI 일정 응답 수신"
            );

            System.out.println(
                    "상태: " + body.getStatus()
            );

            if (body.getRecommendedDetails() != null) {

                System.out.println(
                        "추천 일정 개수: "
                                + body.getRecommendedDetails().size()
                );
            }

            // -------------------------------------------------
            // 4. 응답 반환
            // -------------------------------------------------

            return body;

        } catch (Exception e) {

            System.err.println(
                    "❌ Python AI 일정 생성 호출 실패"
            );

            e.printStackTrace();

            return createErrorResponse(
                    "Python AI 서버 호출에 실패했습니다: "
                            + e.getMessage()
            );
        }
    }


    // =====================================================
    // AI 사용 가능 지역 목록 조회
    //
    // GET /api/travel/ai-regions
    //   ↓
    // GET /api/ai/regions
    // =====================================================

    public AIPlanDto.RegionResponse getAvailableRegions() {

        RestTemplate restTemplate = new RestTemplate();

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

            // -------------------------------------------------
            // 응답이 비어 있는 경우
            // -------------------------------------------------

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

            // -------------------------------------------------
            // 정상 응답
            // -------------------------------------------------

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


    // =====================================================
    // AI 일정 생성 오류 응답 공통 처리
    // =====================================================

    private AIPlanDto.Response createErrorResponse(
            String message
    ) {

        AIPlanDto.Response errorResponse =
                new AIPlanDto.Response();

        errorResponse.setStatus("error");

        errorResponse.setMessage(message);

        errorResponse.setRecommendedDetails(
                new ArrayList<>()
        );

        return errorResponse;
    }
}