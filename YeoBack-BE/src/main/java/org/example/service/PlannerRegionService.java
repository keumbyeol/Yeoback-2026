
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PlannerRegionService {

    private final PlannerRepository plannerRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;

    // =====================================================
    // 개별 플래너 지역 자동 갱신
    // =====================================================

    @Transactional
    public void refreshRegion(Planner planner) {
        List<TravelDetail> details = travelDetailRepository
                .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                        planner.getPlannerId()
                );

        Map<String, Integer> counts = new LinkedHashMap<>();

        for (TravelDetail detail : details) {
            String region = extractRegion(resolveAddress(detail));

            if (region != null) {
                counts.merge(region, 1, Integer::sum);
            }
        }

        String best = null;
        int max = 0;

        for (Map.Entry<String, Integer> entry : counts.entrySet()) {
            if (entry.getValue() > max) {
                best = entry.getKey();
                max = entry.getValue();
            }
        }

        planner.updateRegion(best);
    }

    // =====================================================
    // 기존 플래너 전체 지역 갱신
    // =====================================================

    @Transactional
    public void refreshAllRegions() {
        List<Planner> planners = plannerRepository.findAll();

        for (Planner planner : planners) {
            refreshRegion(planner);
        }
    }

    // =====================================================
    // 일정 장소 주소 조회
    // =====================================================

    private String resolveAddress(TravelDetail detail) {
        if (detail.getPlaceId() == null) {
            return detail.getCustomLocation();
        }

        if (detail.getPlaceType() == null) {
            return null;
        }

        Long id = detail.getPlaceId();

        return switch (detail.getPlaceType()) {
            case "PLACE" ->
                    placeRepository.findById(id)
                            .map(Place::getAddress)
                            .orElse(null);

            case "RESTAURANT" ->
                    restaurantRepository.findById(id)
                            .map(Restaurant::getAddress)
                            .orElse(null);

            case "ACCOMMODATION" ->
                    accommodationRepository.findById(id)
                            .map(Accommodation::getAddress)
                            .orElse(null);

            default -> null;
        };
    }

    // =====================================================
    // 주소에서 여행 지역 추출
    // =====================================================

    private String extractRegion(String address) {
        if (address == null || address.isBlank()) {
            return null;
        }

        String value = address.trim();
        String[] tokens = value.split("\\s+");
        String first = tokens[0];

        if (first.equals("서울특별시") || first.equals("서울")) {
            return "서울";
        }

        if (first.equals("부산광역시") || first.equals("부산")) {
            return "부산";
        }

        if (first.equals("대구광역시") || first.equals("대구")) {
            return "대구";
        }

        if (first.equals("인천광역시") || first.equals("인천")) {
            return "인천";
        }

        if (first.equals("광주광역시") || first.equals("광주")) {
            return "광주";
        }

        if (first.equals("대전광역시") || first.equals("대전")) {
            return "대전";
        }

        if (first.equals("울산광역시") || first.equals("울산")) {
            return "울산";
        }

        if (first.equals("세종특별자치시") || first.equals("세종")) {
            return "세종";
        }

        if (first.startsWith("제주")) {
            return "제주";
        }

        boolean province =
                first.endsWith("도") ||
                        first.endsWith("특별자치도");

        if (province && tokens.length > 1) {
            String city = tokens[1];

            if (city.endsWith("시") || city.endsWith("군")) {
                return city.substring(0, city.length() - 1);
            }
        }

        if (province) {
            return first
                    .replace("특별자치도", "")
                    .replace("도", "");
        }

        // 주소가 시/군 이름으로 시작하는 경우
        if (first.endsWith("시") || first.endsWith("군")) {
            return first.substring(0, first.length() - 1);
        }

        return null;
    }
}
