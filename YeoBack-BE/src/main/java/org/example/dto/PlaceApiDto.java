package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

public class PlaceApiDto {

    // 관광지/식당 수집 요청 (Overpass API 기반)
    // areaName: OSM에 등록된 지역명 (예: "지역명 지역명" 또는 "Tokyo")
    // osmTagKey/osmTagValue: OSM 태그 (관광지 예: tourism=attraction, 식당 예: amenity=restaurant)
    // category: DB에 저장할 카테고리(한글 설명)
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FetchOsmPlaceRequest {
        private String areaName;
        private String osmTagKey;
        private String osmTagValue;
        private String category;
    }

    // 숙소 수집 요청 (라쿠텐 지역 코드 기반)
    @Getter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class FetchAccommodationRequest {
        private String largeClassCode;  // 예: japan
        private String middleClassCode; // 예: tokyo
        private String smallClassCode;  // 선택
    }
}
