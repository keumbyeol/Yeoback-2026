package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.client.TourApiClient;
import org.example.entity.Place;
import org.example.repository.PlaceRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlaceApiService {

    private final TourApiClient tourApiClient;
    private final PlaceRepository placeRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // 관광지 계열 contentTypeId: 12(관광지), 14(문화시설), 15(행사/공연/축제), 25(여행코스), 28(레포츠)
    private static final String DEFAULT_CONTENT_TYPE_ID = "12";
    public static final java.util.Set<String> ATTRACTION_TYPE_IDS =
            java.util.Set.of("12", "14", "15", "25", "28");

    public List<Place> collectAndSave(String keyword, String contentTypeId, int pageNo, int numOfRows) {
        String typeId = contentTypeId != null ? contentTypeId : DEFAULT_CONTENT_TYPE_ID;
        JsonNode items = fetchSearchItems(keyword, typeId, pageNo, numOfRows);
        return processItems(items);
    }

    // 지역 전체 수집 (예: areaCode=1 -> 서울 전체 관광지). OSM bbox 조회와 같은 역할.
    public List<Place> collectByArea(String areaCode, String sigunguCode, String contentTypeId, int pageNo, int numOfRows) {
        String typeId = contentTypeId != null ? contentTypeId : DEFAULT_CONTENT_TYPE_ID;
        JsonNode items = fetchAreaItems(areaCode, sigunguCode, typeId, pageNo, numOfRows);
        return processItems(items);
    }

    private List<Place> processItems(JsonNode items) {
        List<Place> saved = new ArrayList<>();
        for (JsonNode item : items) {
            Place place = saveIfNew(item);
            if (place != null) {
                saved.add(place);
            }
        }
        return saved;
    }

    // 항목 하나를 받아서 관광지 계열이면 저장. AreaCollectorService에서도 재사용.
    // 관광지 계열이 아니거나, 이미 저장돼 있거나, 상세조회 실패면 null 반환.
    public Place saveIfNew(JsonNode item) {
        String contentId = textOrNull(item, "contentid");
        String actualTypeId = textOrNull(item, "contenttypeid");
        String typeId = actualTypeId != null ? actualTypeId : DEFAULT_CONTENT_TYPE_ID;

        if (!ATTRACTION_TYPE_IDS.contains(typeId)) {
            return null;
        }
        if (contentId == null || placeRepository.existsByExternalPlaceId(contentId)) {
            return null;
        }

        JsonNode common = fetchDetailCommon(contentId);
        JsonNode intro = fetchDetailIntro(contentId, typeId);

        if (common == null) {
            return null;
        }

        Place place = Place.builder()
                .placeName(textOrNull(common, "title"))
                .address(textOrNull(common, "addr1"))
                .latitude(doubleOrNull(common, "mapy"))
                .longitude(doubleOrNull(common, "mapx"))
                .description(textOrNull(common, "overview"))
                .placeImageUrl(textOrNull(common, "firstimage"))
                .category(mapCategory(typeId))
                .externalPlaceId(contentId)
                .contentTypeId(typeId)
                .build();

        placeRepository.save(place);
        return place;
    }

    private JsonNode fetchAreaItems(String areaCode, String sigunguCode, String contentTypeId, int pageNo, int numOfRows) {
        try {
            String raw = tourApiClient.getAreaBasedList(areaCode, sigunguCode, contentTypeId, pageNo, numOfRows).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode item = root.path("response").path("body").path("items").path("item");
            return toArray(item);
        } catch (org.springframework.web.reactive.function.client.WebClientResponseException e) {
            System.out.println("지역 조회 실패 (상태코드: " + e.getStatusCode() + ")");
            System.out.println("응답 본문: " + e.getResponseBodyAsString());
            return objectMapper.createArrayNode();
        } catch (Exception e) {
            System.out.println("지역 조회 실패: " + e.getMessage());
            return objectMapper.createArrayNode();
        }
    }

    private JsonNode fetchSearchItems(String keyword, String contentTypeId, int pageNo, int numOfRows) {
        try {
            String raw = tourApiClient.searchKeyword(keyword, contentTypeId, pageNo, numOfRows).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode item = root.path("response").path("body").path("items").path("item");
            return toArray(item);
        } catch (org.springframework.web.reactive.function.client.WebClientResponseException e) {
            System.out.println("검색 실패 (상태코드: " + e.getStatusCode() + ")");
            System.out.println("응답 본문: " + e.getResponseBodyAsString());
            return objectMapper.createArrayNode();
        } catch (Exception e) {
            System.out.println("검색 실패: " + e.getMessage());
            return objectMapper.createArrayNode();
        }
    }

    private JsonNode fetchDetailCommon(String contentId) {
        try {
            String raw = tourApiClient.getDetailCommon(contentId).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode item = root.path("response").path("body").path("items").path("item");
            JsonNode arr = toArray(item);
            return arr.size() > 0 ? arr.get(0) : null;
        } catch (Exception e) {
            System.out.println("공통정보 조회 실패 (contentId=" + contentId + "): " + e.getMessage());
            return null;
        }
    }

    private JsonNode fetchDetailIntro(String contentId, String contentTypeId) {
        try {
            String raw = tourApiClient.getDetailIntro(contentId, contentTypeId).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode item = root.path("response").path("body").path("items").path("item");
            JsonNode arr = toArray(item);
            return arr.size() > 0 ? arr.get(0) : null;
        } catch (Exception e) {
            System.out.println("소개정보 조회 실패 (contentId=" + contentId + "): " + e.getMessage());
            return null;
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

    private Double doubleOrNull(JsonNode node, String field) {
        String v = textOrNull(node, field);
        return v == null ? null : Double.parseDouble(v);
    }

    private String mapCategory(String contentTypeId) {
        return switch (contentTypeId) {
            case "12" -> "관광명소";
            case "14" -> "문화시설";
            case "15" -> "행사/공연/축제";
            case "25" -> "여행코스";
            case "28" -> "레포츠";
            default -> "기타";
        };
    }
}