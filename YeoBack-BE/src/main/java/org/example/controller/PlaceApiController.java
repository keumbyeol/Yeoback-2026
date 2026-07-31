package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.entity.Place;
import org.example.service.PlaceApiService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/places")
@RequiredArgsConstructor
public class PlaceApiController {

    private final PlaceApiService placeApiService;

    // 예: POST /api/admin/places/collect?keyword=경복궁&contentTypeId=12&pageNo=1&numOfRows=20
    @PostMapping("/collect")
    public List<Place> collect(
            @RequestParam String keyword,
            @RequestParam(required = false) String contentTypeId,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int numOfRows
    ) {
        return placeApiService.collectAndSave(keyword, contentTypeId, pageNo, numOfRows);
    }

    // 예: POST /api/admin/places/collect-area?areaCode=1&contentTypeId=12&pageNo=1&numOfRows=100
    // areaCode: 서울=1,인천=2,대전=3,대구=4,광주=5,부산=6,울산=7,세종=8,경기=31,강원=32,충북=33,충남=34,경북=35,경남=36,전북=37,전남=38,제주=39
    @PostMapping("/collect-area")
    public List<Place> collectByArea(
            @RequestParam String areaCode,
            @RequestParam(required = false) String sigunguCode,
            @RequestParam(required = false) String contentTypeId,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "100") int numOfRows
    ) {
        return placeApiService.collectByArea(areaCode, sigunguCode, contentTypeId, pageNo, numOfRows);
    }
}