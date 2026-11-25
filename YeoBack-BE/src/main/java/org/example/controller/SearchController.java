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

    // Python 서버 없이 DB에 저장된 검색 가능 지역 조회
    @GetMapping("/regions")
    public ResponseEntity<List<String>> getRegions() {
        return ResponseEntity.ok(searchService.getRegions());
    }

    @GetMapping
    public ResponseEntity<List<SearchDto.Response>> search(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String placeCategory,
            @RequestParam(required = false, defaultValue = "false") Boolean imageOnly,
            @RequestParam(required = false, defaultValue = "default") String sort
    ) {
        return ResponseEntity.ok(searchService.search(keyword, region, type, placeCategory, imageOnly, sort));
    }

    @GetMapping("/places")
    public ResponseEntity<List<SearchDto.Response>> getAllPlaces(
            @RequestParam(required = false) String region,
            @RequestParam(required = false) String placeCategory,
            @RequestParam(required = false, defaultValue = "false") Boolean imageOnly,
            @RequestParam(required = false, defaultValue = "default") String sort
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "PLACE", placeCategory, imageOnly, sort));
    }

    @GetMapping("/restaurants")
    public ResponseEntity<List<SearchDto.Response>> getAllRestaurants(
            @RequestParam(required = false) String region,
            @RequestParam(required = false, defaultValue = "false") Boolean imageOnly,
            @RequestParam(required = false, defaultValue = "default") String sort
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "RESTAURANT", null, imageOnly, sort));
    }

    @GetMapping("/accommodations")
    public ResponseEntity<List<SearchDto.Response>> getAllAccommodations(
            @RequestParam(required = false) String region,
            @RequestParam(required = false, defaultValue = "false") Boolean imageOnly,
            @RequestParam(required = false, defaultValue = "default") String sort
    ) {
        return ResponseEntity.ok(searchService.search(null, region, "ACCOMMODATION", null, imageOnly, sort));
    }
}
