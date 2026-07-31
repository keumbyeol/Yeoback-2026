package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.service.AreaCollectorService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/area")
@RequiredArgsConstructor
public class AreaCollectorController {

    private final AreaCollectorService areaCollectorService;

    // 예: POST /api/admin/area/collect?areaCode=1&pageNo=1&numOfRows=100
    // 한 페이지만 수집 (테스트/부분 수집용)
    @PostMapping("/collect")
    public AreaCollectorService.AreaCollectResult collect(
            @RequestParam String areaCode,
            @RequestParam(required = false) String sigunguCode,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "100") int numOfRows
    ) {
        return areaCollectorService.collect(areaCode, sigunguCode, pageNo, numOfRows);
    }

    // 예: POST /api/admin/area/collect-all?areaCode=1&numOfRows=100&startPage=8
    // 지역 전체를 totalCount 다 채울 때까지 페이지를 자동으로 넘기면서 끝까지 수집
    // startPage를 지정하면 그 페이지부터 이어서 수집 (기본값 1 = 처음부터)
    // areaCode: 서울=1,인천=2,대전=3,대구=4,광주=5,부산=6,울산=7,세종=8,경기=31,강원=32,충북=33,충남=34,경북=35,경남=36,전북=37,전남=38,제주=39
    @PostMapping("/collect-all")
    public AreaCollectorService.AreaCollectResult collectAll(
            @RequestParam String areaCode,
            @RequestParam(required = false) String sigunguCode,
            @RequestParam(defaultValue = "100") int numOfRows,
            @RequestParam(defaultValue = "1") int startPage
    ) {
        return areaCollectorService.collectAll(areaCode, sigunguCode, numOfRows, startPage);
    }
}