package org.example.dto.tour;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class TourApiSearchRequestDto {

    private String areaCode;       // 지역코드 (예: 서울=1)
    private String sigunguCode;    // 시군구코드 (선택)
    private String contentTypeId;  // 관광타입 (관광지=12, 숙박=32, 음식점=39 등)
    private String keyword;        // 키워드 검색 시 사용
    private int pageNo;
    private int numOfRows;
}