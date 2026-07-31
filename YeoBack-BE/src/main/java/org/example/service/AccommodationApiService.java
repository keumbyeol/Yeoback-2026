package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.client.TourApiClient;
import org.example.entity.Accommodation;
import org.example.repository.AccommodationRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccommodationApiService {

    private final TourApiClient tourApiClient;
    private final AccommodationRepository accommodationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public static final String CONTENT_TYPE_ID = "32"; // 숙박

    public List<Accommodation> collectAndSave(String keyword, int pageNo, int numOfRows) {
        List<Accommodation> saved = new ArrayList<>();
        JsonNode items = fetchSearchItems(keyword, pageNo, numOfRows);

        for (JsonNode item : items) {
            Accommodation accommodation = saveIfNew(item);
            if (accommodation != null) {
                saved.add(accommodation);
            }
        }
        return saved;
    }

    private static final int MAX_PAGES_SAFETY = 200;

    public static class AreaResult {
        public int totalCount;
        public int pagesFetched;
        public int savedCount;
    }

    // 숙박만 필터링해서 지역 전체를 totalCount 다 채울 때까지 자동으로 페이지를 넘기며 수집
    public AreaResult collectAllByArea(String areaCode, String sigunguCode, int numOfRows) {
        AreaResult result = new AreaResult();
        int pageNo = 1;

        while (pageNo <= MAX_PAGES_SAFETY) {
            AreaPage page = fetchAreaItems(areaCode, sigunguCode, pageNo, numOfRows);
            result.totalCount = page.totalCount;
            result.pagesFetched = pageNo;

            if (page.items.size() == 0) {
                break;
            }

            for (JsonNode item : page.items) {
                if (saveIfNew(item) != null) {
                    result.savedCount++;
                }
            }

            if (pageNo * numOfRows >= page.totalCount) {
                break;
            }
            pageNo++;
        }

        return result;
    }

    private static class AreaPage {
        JsonNode items;
        int totalCount;
    }

    private AreaPage fetchAreaItems(String areaCode, String sigunguCode, int pageNo, int numOfRows) {
        AreaPage page = new AreaPage();
        try {
            String raw = tourApiClient.getAreaBasedList(areaCode, sigunguCode, CONTENT_TYPE_ID, pageNo, numOfRows).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode body = root.path("response").path("body");
            page.items = toArray(body.path("items").path("item"));
            page.totalCount = body.path("totalCount").asInt(0);
            return page;
        } catch (Exception e) {
            System.out.println("지역 조회 실패: " + e.getMessage());
            page.items = objectMapper.createArrayNode();
            page.totalCount = 0;
            return page;
        }
    }

    // 항목 하나를 받아서 저장. AreaCollectorService에서도 재사용.
    // 이미 저장돼 있거나 상세조회 실패면 null 반환.
    public Accommodation saveIfNew(JsonNode item) {
        String contentId = textOrNull(item, "contentid");
        if (contentId == null || accommodationRepository.existsByExternalPlaceId(contentId)) {
            return null;
        }

        JsonNode common = fetchDetailCommon(contentId);
        JsonNode intro = fetchDetailIntro(contentId);

        if (common == null) {
            return null;
        }

        Accommodation accommodation = Accommodation.builder()
                .accName(textOrNull(common, "title"))
                .address(textOrNull(common, "addr1"))
                .latitude(doubleOrNull(common, "mapy"))
                .longitude(doubleOrNull(common, "mapx"))
                .description(textOrNull(common, "overview"))
                .placeImageUrl(textOrNull(common, "firstimage"))
                .category("숙소")
                .checkIn(intro != null ? textOrNull(intro, "checkintime") : null)
                .checkOut(intro != null ? textOrNull(intro, "checkouttime") : null)
                .externalPlaceId(contentId)
                .contentTypeId(CONTENT_TYPE_ID)
                .build();

        accommodationRepository.save(accommodation);
        return accommodation;
    }

    private JsonNode fetchSearchItems(String keyword, int pageNo, int numOfRows) {
        try {
            String raw = tourApiClient.searchKeyword(keyword, CONTENT_TYPE_ID, pageNo, numOfRows).block();
            JsonNode root = objectMapper.readTree(raw);
            JsonNode item = root.path("response").path("body").path("items").path("item");
            return toArray(item);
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

    private JsonNode fetchDetailIntro(String contentId) {
        try {
            String raw = tourApiClient.getDetailIntro(contentId, CONTENT_TYPE_ID).block();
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
}