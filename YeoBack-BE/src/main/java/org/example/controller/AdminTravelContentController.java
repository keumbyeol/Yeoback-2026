
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminTravelContentDto;
import org.example.service.AdminTravelContentService;
import org.example.service.RestaurantApiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/travel-contents")
@RequiredArgsConstructor
public class AdminTravelContentController {

    private final AdminTravelContentService adminTravelContentService;

    // 식당 카테고리 재분류 서비스
    private final RestaurantApiService restaurantApiService;

    /**
     * 여행 콘텐츠 전체 목록 조회
     */
    @GetMapping
    public ResponseEntity<AdminTravelContentDto.PageResponse> getContents(
            @RequestParam(defaultValue = "all") String type,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.getContents(
                        type, keyword, page, size
                )
        );
    }

    /**
     * 식당 카테고리 전체 재분류
     *
     * POST /api/admin/travel-contents/restaurants/reclassify
     */
    @PostMapping("/restaurants/reclassify")
    public ResponseEntity<Map<String, Object>> reclassifyRestaurants() {

        return ResponseEntity.ok(
                restaurantApiService.reclassifyAll()
        );
    }

    /**
     * 여행 콘텐츠 상세 조회
     */
    @GetMapping("/{type}/{id}")
    public ResponseEntity<AdminTravelContentDto.DetailResponse> getDetail(
            @PathVariable String type,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.getDetail(type, id)
        );
    }

    /**
     * 여행 콘텐츠 정보 수정
     */
    @PatchMapping("/{type}/{id}")
    public ResponseEntity<AdminTravelContentDto.DetailResponse> updateContent(
            @PathVariable String type,
            @PathVariable Long id,
            @RequestBody AdminTravelContentDto.UpdateRequest request
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.updateContent(
                        type, id, request
                )
        );
    }

    /**
     * 여행 콘텐츠 삭제
     */
    @DeleteMapping("/{type}/{id}")
    public ResponseEntity<Void> deleteContent(
            @PathVariable String type,
            @PathVariable Long id
    ) {
        adminTravelContentService.deleteContent(type, id);

        return ResponseEntity.noContent().build();
    }
}
