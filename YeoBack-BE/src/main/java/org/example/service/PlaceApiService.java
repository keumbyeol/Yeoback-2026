package org.example.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.example.repository.AccommodationRepository;
import org.example.repository.PlaceRepository;
import org.example.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlaceApiService {

    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;

    @Value("${external-api.rakuten.application-id}")
    private String rakutenApplicationId;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Overpass API 공개 서버 (OSM 데이터 대량 조회용, Nominatim과 달리 대량 조회 허용)
    private static final String OVERPASS_API_URL = "https://overpass-api.de/api/interpreter";

    private static final String RAKUTEN_SIMPLE_HOTEL_SEARCH_URL =
            "https://app.rakuten.co.jp/services/api/Travel/SimpleHotelSearch/20170426";

    // ===================== 관광지 (Overpass API / OSM) =====================
    @Transactional
    public List<Place> fetchAndSavePlacesFromOsm(String areaName, String osmTagKey, String osmTagValue, String category) {
        String query = buildOverpassQuery(areaName, osmTagKey, osmTagValue);
        JsonNode elements = callOverpassApi(query);

        List<Place> savedPlaces = new ArrayList<>();

        for (JsonNode element : elements) {
            String externalId = buildExternalId(element);
            if (externalId == null || placeRepository.existsByExternalPlaceId(externalId)) {
                continue; // 중복 저장 방지
            }

            JsonNode tags = element.path("tags");
            String name = tags.path("name").asText(
                    tags.path("name:ko").asText(tags.path("name:en").asText(""))
            );
            if (name.isBlank()) {
                continue; // 이름 없는 데이터는 스킵
            }

            double[] latLng = extractLatLng(element);

            Place place = Place.builder()
                    .placeName(name)
                    .address(buildAddress(tags))
                    .latitude(latLng[0])
                    .longitude(latLng[1])
                    .category(category)
                    .isLiked(false)
                    .description(tags.path("description").asText(null))
                    .externalPlaceId(externalId)
                    .build();

            savedPlaces.add(placeRepository.save(place));
        }

        return savedPlaces;
    }

    // ===================== 식당 (Overpass API / OSM) =====================
    @Transactional
    public List<Restaurant> fetchAndSaveRestaurantsFromOsm(String areaName, String osmTagKey, String osmTagValue, String category) {
        String query = buildOverpassQuery(areaName, osmTagKey, osmTagValue);
        JsonNode elements = callOverpassApi(query);

        List<Restaurant> savedRestaurants = new ArrayList<>();

        for (JsonNode element : elements) {
            String externalId = buildExternalId(element);
            if (externalId == null || restaurantRepository.existsByExternalPlaceId(externalId)) {
                continue;
            }

            JsonNode tags = element.path("tags");
            String name = tags.path("name").asText(
                    tags.path("name:ko").asText(tags.path("name:en").asText(""))
            );
            if (name.isBlank()) {
                continue;
            }

            double[] latLng = extractLatLng(element);

            // OSM cuisine 태그가 있으면 그걸 category로, 없으면 요청받은 category 사용
            String cuisine = tags.path("cuisine").asText(null);
            String finalCategory = (cuisine != null && !cuisine.isBlank()) ? cuisine : category;

            Restaurant restaurant = Restaurant.builder()
                    .resName(name)
                    .category(finalCategory)
                    .rating(null) // OSM은 별점 정보를 제공하지 않음
                    .address(buildAddress(tags))
                    .latitude(latLng[0])
                    .longitude(latLng[1])
                    .isLiked(false)
                    .priceRange(null) // OSM은 가격대 정보를 제공하지 않음
                    .externalPlaceId(externalId)
                    .build();

            savedRestaurants.add(restaurantRepository.save(restaurant));
        }

        return savedRestaurants;
    }

    // Overpass QL 쿼리 생성 (지역명 기반, area 색인 사용 -> Nominatim 불필요)
    private String buildOverpassQuery(String areaName, String osmTagKey, String osmTagValue) {
        return String.format("""
                [out:json][timeout:25];
                area["name"="%s"]->.searchArea;
                (
                  node["%s"="%s"](area.searchArea);
                  way["%s"="%s"](area.searchArea);
                );
                out center tags;
                """, areaName, osmTagKey, osmTagValue, osmTagKey, osmTagValue);
    }

    private JsonNode callOverpassApi(String query) {
        // URI 객체로 변환해서 전달해야 RestTemplate이 URL을 재인코딩(이중 인코딩)하지 않음
        URI uri = UriComponentsBuilder.fromHttpUrl(OVERPASS_API_URL)
                .queryParam("data", query)
                .build()
                .encode()
                .toUri();

        Object response = restTemplate.getForObject(uri, Object.class);
        JsonNode root = objectMapper.valueToTree(response);

        if (root.has("remark")) {
            // Overpass가 오류/타임아웃 등을 remark 필드로 알려줘 (디버깅용 로그)
            System.out.println("[Overpass API remark] " + root.path("remark").asText());
        }

        return root.path("elements");
    }

    // node면 lat/lon 직접, way면 out center로 받은 center.lat/lon 사용
    private double[] extractLatLng(JsonNode element) {
        if (!element.path("lat").isMissingNode()) {
            return new double[]{element.path("lat").asDouble(), element.path("lon").asDouble()};
        }
        JsonNode center = element.path("center");
        return new double[]{center.path("lat").asDouble(), center.path("lon").asDouble()};
    }

    // OSM element type + id 조합으로 고유 식별자 생성 (예: node/123456)
    private String buildExternalId(JsonNode element) {
        String type = element.path("type").asText(null);
        String id = element.path("id").asText(null);
        if (type == null || id == null) return null;
        return type + "/" + id;
    }

    private String buildAddress(JsonNode tags) {
        StringBuilder sb = new StringBuilder();
        String[] parts = {"addr:postcode", "addr:city", "addr:street", "addr:housenumber"};
        for (String part : parts) {
            String value = tags.path(part).asText(null);
            if (value != null && !value.isBlank()) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(value);
            }
        }
        return sb.toString();
    }

    // ===================== 숙소 (라쿠텐 트래블) =====================
    @Transactional
    public List<Accommodation> fetchAndSaveAccommodations(String largeClassCode, String middleClassCode, String smallClassCode) {
        UriComponentsBuilder builder = UriComponentsBuilder.fromHttpUrl(RAKUTEN_SIMPLE_HOTEL_SEARCH_URL)
                .queryParam("applicationId", rakutenApplicationId)
                .queryParam("format", "json")
                .queryParam("largeClassCode", largeClassCode)
                .queryParam("middleClassCode", middleClassCode);

        if (smallClassCode != null && !smallClassCode.isBlank()) {
            builder.queryParam("smallClassCode", smallClassCode);
        }

        String url = builder.toUriString();

        JsonNode root = objectMapper.valueToTree(restTemplate.getForObject(url, Object.class));
        JsonNode hotels = root.path("hotels");

        List<Accommodation> savedAccommodations = new ArrayList<>();

        for (JsonNode hotelWrapper : hotels) {
            JsonNode hotelInfoArray = hotelWrapper.path("hotel");
            if (!hotelInfoArray.isArray() || hotelInfoArray.isEmpty()) continue;

            JsonNode basicInfo = hotelInfoArray.get(0).path("hotelBasicInfo");
            if (basicInfo.isMissingNode()) continue;

            String hotelNo = basicInfo.path("hotelNo").asText(null);
            if (hotelNo == null || accommodationRepository.existsByExternalHotelNo(hotelNo)) {
                continue;
            }

            String address = (basicInfo.path("address1").asText("") + " " + basicInfo.path("address2").asText("")).trim();

            Accommodation accommodation = Accommodation.builder()
                    .accName(basicInfo.path("hotelName").asText(""))
                    .rating(basicInfo.path("reviewAverage").isMissingNode() ? null : basicInfo.path("reviewAverage").asDouble())
                    .address(address)
                    .latitude(basicInfo.path("latitude").isMissingNode() ? null : basicInfo.path("latitude").asDouble())
                    .longitude(basicInfo.path("longitude").isMissingNode() ? null : basicInfo.path("longitude").asDouble())
                    .isLiked(false)
                    .accType(basicInfo.path("hotelSpecial").asText(null))
                    .checkInOut(null)
                    .externalHotelNo(hotelNo)
                    .build();

            savedAccommodations.add(accommodationRepository.save(accommodation));
        }

        return savedAccommodations;
    }

    // ===================== 조회 =====================
    @Transactional(readOnly = true)
    public List<Place> getAllPlaces() {
        return placeRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<Accommodation> getAllAccommodations() {
        return accommodationRepository.findAll();
    }
}
