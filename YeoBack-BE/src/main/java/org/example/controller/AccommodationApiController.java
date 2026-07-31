package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.entity.Accommodation;
import org.example.service.AccommodationApiService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/accommodations")
@RequiredArgsConstructor
public class AccommodationApiController {

    private final AccommodationApiService accommodationApiService;

    // 예: POST /api/admin/accommodations/collect?keyword=제주&pageNo=1&numOfRows=20
    @PostMapping("/collect")
    public List<Accommodation> collect(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int numOfRows
    ) {
        return accommodationApiService.collectAndSave(keyword, pageNo, numOfRows);
    }

    // 예: POST /api/admin/accommodations/collect-area?areaCode=1&numOfRows=100
    // 숙박(contentTypeId=32)만 필터링해서 지역 전체를 자동으로 끝까지 수집
    @PostMapping("/collect-area")
    public AccommodationApiService.AreaResult collectByArea(
            @RequestParam String areaCode,
            @RequestParam(required = false) String sigunguCode,
            @RequestParam(defaultValue = "100") int numOfRows
    ) {
        return accommodationApiService.collectAllByArea(areaCode, sigunguCode, numOfRows);
    }
}