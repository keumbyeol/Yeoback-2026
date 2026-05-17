package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.DestinationDto;
import org.example.service.DestinationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
@RequiredArgsConstructor
public class DestinationController {

    private final DestinationService destinationService;

    // 전체 조회
    @GetMapping
    public ResponseEntity<List<DestinationDto.Response>> getAll() {
        return ResponseEntity.ok(destinationService.getAll());
    }

    // 카테고리별 조회 (관광지, 음식점, 숙박)
    @GetMapping("/category/{category}")
    public ResponseEntity<List<DestinationDto.Response>> getByCategory(
            @PathVariable String category) {
        return ResponseEntity.ok(destinationService.getByCategory(category));
    }

    // 키워드 검색
    @GetMapping("/search")
    public ResponseEntity<List<DestinationDto.Response>> search(
            @RequestParam String keyword) {
        return ResponseEntity.ok(destinationService.search(keyword));
    }

    // 단건 조회
    @GetMapping("/{destId}")
    public ResponseEntity<DestinationDto.Response> getById(
            @PathVariable Long destId) {
        return ResponseEntity.ok(destinationService.getById(destId));
    }
}
