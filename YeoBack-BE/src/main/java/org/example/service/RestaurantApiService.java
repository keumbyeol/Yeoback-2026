
package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.client.TourApiClient;
import org.example.entity.Restaurant;
import org.example.repository.RestaurantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.TreeMap;

@Service
@RequiredArgsConstructor
public class RestaurantApiService {

    private final TourApiClient tourApiClient;
    private final RestaurantRepository restaurantRepository;
    private final RestaurantCategoryClassifier categoryClassifier;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public static final String CONTENT_TYPE_ID = "39";

    /**
     * TourAPI 음식점 수집 및 저장
     */
    public List<Restaurant> collectAndSave(
            String keyword,
            int pageNo,
            int numOfRows
    ) {
        List<Restaurant> saved = new ArrayList<>();

        JsonNode items = fetchSearchItems(
                keyword,
                pageNo,
                numOfRows
        );

        for (JsonNode item : items) {
            Restaurant restaurant = saveIfNew(item);

            if (restaurant != null) {
                saved.add(restaurant);
            }
        }

        return saved;
    }

    /**
     * TourAPI 항목 하나를 저장
     * AreaCollectorService에서도 재사용
     */
    public Restaurant saveIfNew(JsonNode item) {

        String contentId = textOrNull(
                item,
                "contentid"
        );

        if (contentId == null ||
                restaurantRepository.existsByExternalPlaceId(contentId)) {
            return null;
        }

        JsonNode common = fetchDetailCommon(contentId);
        JsonNode intro = fetchDetailIntro(contentId);

        if (common == null) {
            return null;
        }

        String restaurantName = textOrNull(
                common,
                "title"
        );

        if (restaurantName == null) {
            System.out.println(
                    "식당 이름 누락으로 저장 제외: " + contentId
            );
            return null;
        }

        String signatureMenu = intro != null
                ? textOrNull(intro, "firstmenu")
                : null;

        String category = categoryClassifier.classify(
                restaurantName,
                signatureMenu
        );

        Restaurant restaurant = Restaurant.builder()
                .resName(restaurantName)
                .address(textOrNull(common, "addr1"))
                .latitude(doubleOrNull(common, "mapy"))
                .longitude(doubleOrNull(common, "mapx"))
                .description(textOrNull(common, "overview"))
                .placeImageUrl(textOrNull(common, "firstimage"))
                .category(category)
                .signatureMenu(signatureMenu)
                .externalPlaceId(contentId)
                .contentTypeId(CONTENT_TYPE_ID)
                .build();

        Restaurant savedRestaurant =
                restaurantRepository.save(restaurant);

        System.out.println(
                "식당 저장 완료: "
                        + restaurantName
                        + " / 카테고리: "
                        + category
        );

        return savedRestaurant;
    }

    /**
     * DB에 저장된 모든 식당 카테고리 재분류
     *
     * TourAPI 재호출 없이 기존 식당 이름과
     * 대표 메뉴를 사용합니다.
     */
    @Transactional
    public Map<String, Object> reclassifyAll() {

        List<Restaurant> restaurants =
                restaurantRepository.findAll();

        int totalCount = restaurants.size();
        int updatedCount = 0;
        int unchangedCount = 0;

        Map<String, Integer> categoryCounts =
                new TreeMap<>();

        for (Restaurant restaurant : restaurants) {

            String newCategory = categoryClassifier.classify(
                    restaurant.getResName(),
                    restaurant.getSignatureMenu()
            );

            String oldCategory = restaurant.getCategory();

            if (!Objects.equals(oldCategory, newCategory)) {
                restaurant.updateCategory(newCategory);
                updatedCount++;
            } else {
                unchangedCount++;
            }

            categoryCounts.merge(
                    newCategory,
                    1,
                    Integer::sum
            );
        }

        // @Transactional에 의해 변경된 엔티티가
        // 트랜잭션 커밋 시 DB에 반영됩니다.

        return Map.of(
                "message", "식당 카테고리 재분류 완료",
                "totalCount", totalCount,
                "updatedCount", updatedCount,
                "unchangedCount", unchangedCount,
                "categoryCounts", categoryCounts
        );
    }

    /**
     * TourAPI 키워드 검색
     */
    private JsonNode fetchSearchItems(
            String keyword,
            int pageNo,
            int numOfRows
    ) {
        try {
            String raw = tourApiClient.searchKeyword(
                    keyword,
                    CONTENT_TYPE_ID,
                    pageNo,
                    numOfRows
            ).block();

            if (raw == null || raw.isBlank()) {
                return objectMapper.createArrayNode();
            }

            JsonNode root = objectMapper.readTree(raw);

            JsonNode item = root
                    .path("response")
                    .path("body")
                    .path("items")
                    .path("item");

            return toArray(item);

        } catch (Exception e) {
            System.out.println(
                    "음식점 검색 실패: " + e.getMessage()
            );

            return objectMapper.createArrayNode();
        }
    }

    /**
     * TourAPI 상세 공통정보 조회
     */
    private JsonNode fetchDetailCommon(String contentId) {
        try {
            String raw = tourApiClient
                    .getDetailCommon(contentId)
                    .block();

            if (raw == null || raw.isBlank()) {
                return null;
            }

            JsonNode root = objectMapper.readTree(raw);

            JsonNode item = root
                    .path("response")
                    .path("body")
                    .path("items")
                    .path("item");

            JsonNode arr = toArray(item);

            return arr.size() > 0
                    ? arr.get(0)
                    : null;

        } catch (Exception e) {
            System.out.println(
                    "공통정보 조회 실패 (contentId="
                            + contentId
                            + "): "
                            + e.getMessage()
            );

            return null;
        }
    }

    /**
     * TourAPI 음식점 소개정보 조회
     */
    private JsonNode fetchDetailIntro(String contentId) {
        try {
            String raw = tourApiClient.getDetailIntro(
                    contentId,
                    CONTENT_TYPE_ID
            ).block();

            if (raw == null || raw.isBlank()) {
                return null;
            }

            JsonNode root = objectMapper.readTree(raw);

            JsonNode item = root
                    .path("response")
                    .path("body")
                    .path("items")
                    .path("item");

            JsonNode arr = toArray(item);

            return arr.size() > 0
                    ? arr.get(0)
                    : null;

        } catch (Exception e) {
            System.out.println(
                    "소개정보 조회 실패 (contentId="
                            + contentId
                            + "): "
                            + e.getMessage()
            );

            return null;
        }
    }

    /**
     * JSON item을 배열 형태로 통일
     */
    private JsonNode toArray(JsonNode item) {

        if (item == null ||
                item.isMissingNode() ||
                item.isNull()) {
            return objectMapper.createArrayNode();
        }

        if (item.isArray()) {
            return item;
        }

        return objectMapper
                .createArrayNode()
                .add(item);
    }

    /**
     * 문자열 필드 추출
     */
    private String textOrNull(
            JsonNode node,
            String field
    ) {
        if (node == null) {
            return null;
        }

        JsonNode value = node.get(field);

        if (value == null ||
                value.isNull() ||
                value.asText().isBlank()) {
            return null;
        }

        return value.asText().trim();
    }

    /**
     * 좌표 필드 추출
     */
    private Double doubleOrNull(
            JsonNode node,
            String field
    ) {
        String value = textOrNull(node, field);

        if (value == null) {
            return null;
        }

        try {
            return Double.parseDouble(value);

        } catch (NumberFormatException e) {
            System.out.println(
                    "좌표 변환 실패: " + value
            );

            return null;
        }
    }
}
