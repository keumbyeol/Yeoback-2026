package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.SearchDto;
import org.example.service.SearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {

    private final SearchService searchService;

    // 통합 검색: 키워드 + 지역 + 카테고리 조합 (전부 선택사항)
    @GetMapping
    public ResponseEntity<List<SearchDto.Response>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String category
    ) {
        return ResponseEntity.ok(searchService.search(keyword, region, category));
    }

    // 관광지 전체 목록 (DB 조회, 외부 API 호출 없음)
    @GetMapping("/places")
    public ResponseEntity<List<SearchDto.Response>> getAllPlaces(
            @RequestParam(required = false) String region
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "PLACE"));
    }

    // 음식점 전체 목록
    @GetMapping("/restaurants")
    public ResponseEntity<List<SearchDto.Response>> getAllRestaurants(
            @RequestParam(required = false) String region
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "RESTAURANT"));
    }

    // 숙박 전체 목록
    @GetMapping("/accommodations")
    public ResponseEntity<List<SearchDto.Response>> getAllAccommodations(
            @RequestParam(required = false) String region
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "ACCOMMODATION"));
    }
}