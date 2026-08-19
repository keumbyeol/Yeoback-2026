package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.client.TourApiClient;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AreaCollectorService {

    private final TourApiClient tourApiClient;
    private final PlaceApiService placeApiService;
    private final RestaurantApiService restaurantApiService;
    private final AccommodationApiService accommodationApiService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private static final int MAX_PAGES_SAFETY = 200; // 무한루프 방지용 안전장치

    public static class AreaCollectResult {
        public int placeCount;
        public int restaurantCount;
        public int accommodationCount;
        public int skippedCount;
        public int totalCount;
        public int pagesFetched;
    }

    // 지역 전체를 카테고리 필터 없이 한 페이지만 훑어서 분류 저장 (기존 방식, 필요하면 계속 사용 가능)
    public AreaCollectResult collect(String areaCode, String sigunguCode, int pageNo, int numOfRows) {
        AreaCollectResult result = new AreaCollectResult();
        AreaPageResponse page = fetchAreaItems(areaCode, sigunguCode, pageNo, numOfRows);
        result.totalCount = page.totalCount;
        result.pagesFetched = 1;
        classifyAndSave(page.items, result);
        return result;
    }

    // 지역 전체를 totalCount 다 채울 때까지 페이지를 자동으로 넘기면서 끝까지 수집
    // startPage를 지정하면 그 페이지부터 이어서 수집 (기본값 1 = 처음부터)
    public AreaCollectResult collectAll(String areaCode, String sigunguCode, int numOfRows, int startPage) {
        AreaCollectResult result = new AreaCollectResult();
        int pageNo = Math.max(startPage, 1);

        System.out.println("[수집시작] areaCode=" + areaCode + " startPage=" + pageNo + " numOfRows=" + numOfRows);

        while (pageNo <= MAX_PAGES_SAFETY) {
            AreaPageResponse page = fetchAreaItems(areaCode, sigunguCode, pageNo, numOfRows);
            result.totalCount = page.totalCount;
            result.pagesFetched = pageNo;

            if (page.items.size() == 0) {
                System.out.println("[수집종료] page=" + pageNo + " 에서 더 이상 데이터 없음");
                break; // 더 이상 데이터 없음
            }

            classifyAndSave(page.items, result);

            System.out.println("[진행상황] page=" + pageNo
                    + " / totalCount=" + page.totalCount
                    + " / 누적 place=" + result.placeCount
                    + " restaurant=" + result.restaurantCount
                    + " accommodation=" + result.accommodationCount
                    + " skipped=" + result.skippedCount);

            int collectedSoFar = pageNo * numOfRows;
            if (collectedSoFar >= page.totalCount) {
                System.out.println("[수집완료] totalCount 다 채움 (page=" + pageNo + ")");
                break; // totalCount 다 채움
            }
            pageNo++;
        }

        return result;
    }

    private void classifyAndSave(JsonNode items, AreaCollectResult result) {
        for (JsonNode item : items) {
            String typeId = textOrNull(item, "contenttypeid");
            if (typeId == null) {
                result.skippedCount++;
                continue;
            }

            try {
                if (PlaceApiService.ATTRACTION_TYPE_IDS.contains(typeId)) {
                    if (placeApiService.saveIfNew(item) != null) {
                        result.placeCount++;
                    }
                } else if (typeId.equals(RestaurantApiService.CONTENT_TYPE_ID)) {
                    if (restaurantApiService.saveIfNew(item) != null) {
                        result.restaurantCount++;
                    }
                } else if (typeId.equals(AccommodationApiService.CONTENT_TYPE_ID)) {
                    if (accommodationApiService.saveIfNew(item) != null) {
                        result.accommodationCount++;
                    }
                } else {
                    result.skippedCount++; // 쇼핑 등 관심 없는 타입
                }
            } catch (Exception e) {
                // 한 항목 저장이 실패해도(예: TourAPI가 같은 페이지 안에서 contentId를 중복 반환하는
                // 경우처럼 뜬금없는 unique 제약 위반) 전체 수집이 죽지 않고 계속 진행되게 함
                System.out.println("[항목 저장 실패, 건너뜀] contentId=" + textOrNull(item, "contentid")
                        + " typeId=" + typeId + " 이유=" + e.getMessage());
                result.skippedCount++;
            }
        }
    }

    private static class AreaPageResponse {
        JsonNode items;
        int totalCount;
    }

    private AreaPageResponse fetchAreaItems(String areaCode, String sigunguCode, int pageNo, int numOfRows) {
        AreaPageResponse response = new AreaPageResponse();
        try {
            // contentTypeId를 넘기지 않아서 지역 전체(모든 타입)를 한 번에 받아옴
            String raw = tourApiClient.getAreaBasedList(areaCode, sigunguCode, null, pageNo, numOfRows).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode body = root.path("response").path("body");
            JsonNode item = body.path("items").path("item");
            response.items = toArray(item);
            response.totalCount = body.path("totalCount").asInt(0);
            return response;
        } catch (org.springframework.web.reactive.function.client.WebClientResponseException e) {
            System.out.println("지역 조회 실패 (상태코드: " + e.getStatusCode() + ")");
            System.out.println("응답 본문: " + e.getResponseBodyAsString());
            response.items = objectMapper.createArrayNode();
            response.totalCount = 0;
            return response;
        } catch (Exception e) {
            System.out.println("지역 조회 실패: " + e.getMessage());
            response.items = objectMapper.createArrayNode();
            response.totalCount = 0;
            return response;
        }
    }

    private JsonNode toArray(JsonNode item) {
        if (item.isMissingNode() || item.isNull()) {
            return objectMapper.createArrayNode();
        }
        if (item.isArray()) {
            return item;
        }
        return objectMapper.createArrayNode().add(item);
    }

    private String textOrNull(JsonNode node, String field) {
        JsonNode v = node.get(field);
        return (v == null || v.isNull() || v.asText().isBlank()) ? null : v.asText();
    }
}