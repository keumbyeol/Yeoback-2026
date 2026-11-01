
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.SearchDto;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.example.repository.AccommodationRepository;
import org.example.repository.PlaceRepository;
import org.example.repository.RestaurantRepository;
import org.example.repository.WishlistRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class SearchService {

    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;
    private final WishlistRepository wishlistRepository;

    /**
     * 통합 검색
     *
     * keyword:
     * 검색어
     *
     * region:
     * 서울 / 부산 / 강원 ...
     *
     * type:
     * PLACE / RESTAURANT / ACCOMMODATION
     * null이면 전체
     *
     * placeCategory:
     * PLACE 검색에서만 사용
     * 관광명소 / 문화시설 / 행사/공연/축제 / 레포츠
     *
     * imageOnly:
     * true이면 이미지 있는 결과만
     *
     * sort:
     * default / name / popular
     */
    /**
     * 검색 전용 지역 목록: Python 서버에 의존하지 않습니다.
     * 검색 대상 세 테이블의 주소에서 시/도 이름을 추출합니다.
     */
    @Transactional(readOnly = true)
    public List<String> getRegions() {
        java.util.Set<String> found = new java.util.HashSet<>();

        for (Place place : placeRepository.search(null, null, null)) {
            addRegion(found, place.getAddress());
        }
        for (Restaurant restaurant : restaurantRepository.search(null, null)) {
            addRegion(found, restaurant.getAddress());
        }
        for (Accommodation accommodation : accommodationRepository.search(null, null)) {
            addRegion(found, accommodation.getAddress());
        }

        // 화면에서 순서가 일정하도록 정렬합니다.
        List<String> regions = new ArrayList<>(found);
        regions.sort(String::compareTo);
        return regions;
    }

    private void addRegion(java.util.Set<String> regions, String address) {
        if (address == null || address.isBlank()) return;
        String value = address.strip();

        // 정식 명칭과 약칭을 프론트 필터의 시/도 명칭으로 통일합니다.
        String[][] names = {
                {"서울", "서울특별시"}, {"부산", "부산광역시"},
                {"대구", "대구광역시"}, {"인천", "인천광역시"},
                {"광주", "광주광역시"}, {"대전", "대전광역시"},
                {"울산", "울산광역시"}, {"세종", "세종특별자치시"},
                {"경기", "경기도"}, {"강원", "강원특별자치도", "강원도"},
                {"충북", "충청북도"}, {"충남", "충청남도"},
                {"전북", "전북특별자치도", "전라북도"},
                {"전남", "전라남도"}, {"경북", "경상북도"},
                {"경남", "경상남도"}, {"제주", "제주특별자치도", "제주도"}
        };
        for (String[] group : names) {
            for (String alias : group) {
                if (value.equals(alias) || value.startsWith(alias + " ")) {
                    regions.add(group[0]);
                    return;
                }
            }
        }
    }

    @Transactional(readOnly = true)
    public List<SearchDto.Response> search(
            String keyword,
            String region,
            String type,
            String placeCategory,
            Boolean imageOnly,
            String sort
    ) {

        String kw = blankToNull(keyword);
        String rg = blankToNull(region);
        String searchType = blankToNull(type);
        String selectedPlaceCategory = blankToNull(placeCategory);
        String sortType = blankToNull(sort);

        boolean onlyImage = Boolean.TRUE.equals(imageOnly);

        List<SearchDto.Response> result = new ArrayList<>();


        // ---------------------------------------------------------------------
        // PLACE
        // ---------------------------------------------------------------------

        if (
                searchType == null ||
                        searchType.equalsIgnoreCase("PLACE")
        ) {

            Map<Long, Long> likeCountMap =
                    getLikeCountMap("PLACE");


            List<Place> places =
                    placeRepository.search(
                            kw,
                            rg,
                            selectedPlaceCategory
                    );


            for (Place place : places) {

                if (
                        onlyImage &&
                                isBlank(place.getPlaceImageUrl())
                ) {
                    continue;
                }


                result.add(
                        new SearchDto.Response(
                                "PLACE",
                                place.getPlaceId(),
                                place.getPlaceName(),
                                place.getCategory(),
                                place.getAddress(),
                                place.getLatitude(),
                                place.getLongitude(),
                                place.getPlaceImageUrl(),
                                likeCountMap.getOrDefault(
                                        place.getPlaceId(),
                                        0L
                                )
                        )
                );
            }
        }


        // ---------------------------------------------------------------------
        // RESTAURANT
        // ---------------------------------------------------------------------

        if (
                searchType == null ||
                        searchType.equalsIgnoreCase("RESTAURANT")
        ) {

            Map<Long, Long> likeCountMap =
                    getLikeCountMap("RESTAURANT");


            List<Restaurant> restaurants =
                    restaurantRepository.search(
                            kw,
                            rg
                    );


            for (Restaurant restaurant : restaurants) {

                if (
                        onlyImage &&
                                isBlank(restaurant.getPlaceImageUrl())
                ) {
                    continue;
                }


                result.add(
                        new SearchDto.Response(
                                "RESTAURANT",
                                restaurant.getResId(),
                                restaurant.getResName(),
                                restaurant.getCategory(),
                                restaurant.getAddress(),
                                restaurant.getLatitude(),
                                restaurant.getLongitude(),
                                restaurant.getPlaceImageUrl(),
                                likeCountMap.getOrDefault(
                                        restaurant.getResId(),
                                        0L
                                )
                        )
                );
            }
        }


        // ---------------------------------------------------------------------
        // ACCOMMODATION
        // ---------------------------------------------------------------------

        if (
                searchType == null ||
                        searchType.equalsIgnoreCase("ACCOMMODATION")
        ) {

            Map<Long, Long> likeCountMap =
                    getLikeCountMap("ACCOMMODATION");


            List<Accommodation> accommodations =
                    accommodationRepository.search(
                            kw,
                            rg
                    );


            for (Accommodation accommodation : accommodations) {

                if (
                        onlyImage &&
                                isBlank(accommodation.getPlaceImageUrl())
                ) {
                    continue;
                }


                result.add(
                        new SearchDto.Response(
                                "ACCOMMODATION",
                                accommodation.getAccId(),
                                accommodation.getAccName(),
                                accommodation.getCategory(),
                                accommodation.getAddress(),
                                accommodation.getLatitude(),
                                accommodation.getLongitude(),
                                accommodation.getPlaceImageUrl(),
                                likeCountMap.getOrDefault(
                                        accommodation.getAccId(),
                                        0L
                                )
                        )
                );
            }
        }


        // ---------------------------------------------------------------------
        // 정렬
        // ---------------------------------------------------------------------

        sortResult(
                result,
                sortType
        );


        return result;
    }


    /**
     * Wishlist 집계 결과를
     *
     * placeId -> likeCount
     *
     * Map으로 변환
     */
    private Map<Long, Long> getLikeCountMap(
            String placeType
    ) {

        Map<Long, Long> likeCountMap =
                new HashMap<>();


        List<Object[]> rows =
                wishlistRepository.countLikesByPlaceType(
                        placeType
                );


        for (Object[] row : rows) {

            Long placeId =
                    (Long) row[0];

            Long likeCount =
                    (Long) row[1];


            likeCountMap.put(
                    placeId,
                    likeCount
            );
        }


        return likeCountMap;
    }


    /**
     * 검색 결과 정렬
     */
    private void sortResult(
            List<SearchDto.Response> result,
            String sort
    ) {

        // 기본순
        if (
                sort == null ||
                        sort.equalsIgnoreCase("default")
        ) {
            return;
        }


        // 이름순
        if (
                sort.equalsIgnoreCase("name")
        ) {

            result.sort(
                    Comparator.comparing(
                            SearchDto.Response::getName,
                            Comparator.nullsLast(
                                    String.CASE_INSENSITIVE_ORDER
                            )
                    )
            );

            return;
        }


        // 인기순
        // likeCount 내림차순
        // 같은 찜 수라면 이름순
        if (
                sort.equalsIgnoreCase("popular")
        ) {

            result.sort(
                    Comparator
                            .comparing(
                                    SearchDto.Response::getLikeCount,
                                    Comparator.nullsLast(
                                            Comparator.naturalOrder()
                                    )
                            )
                            .reversed()
                            .thenComparing(
                                    SearchDto.Response::getName,
                                    Comparator.nullsLast(
                                            String.CASE_INSENSITIVE_ORDER
                                    )
                            )
            );
        }
    }


    /**
     * null 또는 빈 문자열 -> null
     */
    private String blankToNull(
            String value
    ) {

        return (
                value == null ||
                        value.isBlank()
        )
                ? null
                : value;
    }


    private boolean isBlank(
            String value
    ) {

        return (
                value == null ||
                        value.isBlank()
        );
    }
}
