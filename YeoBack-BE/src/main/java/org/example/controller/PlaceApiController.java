package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlaceApiDto;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.example.service.PlaceApiService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/place-api")
@RequiredArgsConstructor
public class PlaceApiController {

    private final PlaceApiService placeApiService;

    // 관광지 데이터 수집 (Overpass API / OSM)
    @PostMapping("/places/fetch")
    public ResponseEntity<List<Place>> fetchPlaces(@RequestBody PlaceApiDto.FetchOsmPlaceRequest request) {
        List<Place> saved = placeApiService.fetchAndSavePlacesFromOsm(
                request.getAreaName(), request.getOsmTagKey(), request.getOsmTagValue(), request.getCategory());
        return ResponseEntity.ok(saved);
    }

    // 식당 데이터 수집 (Overpass API / OSM)
    @PostMapping("/restaurants/fetch")
    public ResponseEntity<List<Restaurant>> fetchRestaurants(@RequestBody PlaceApiDto.FetchOsmPlaceRequest request) {
        List<Restaurant> saved = placeApiService.fetchAndSaveRestaurantsFromOsm(
                request.getAreaName(), request.getOsmTagKey(), request.getOsmTagValue(), request.getCategory());
        return ResponseEntity.ok(saved);
    }

    // 숙소 데이터 수집 (라쿠텐 트래블)
    @PostMapping("/accommodations/fetch")
    public ResponseEntity<List<Accommodation>> fetchAccommodations(@RequestBody PlaceApiDto.FetchAccommodationRequest request) {
        List<Accommodation> saved = placeApiService.fetchAndSaveAccommodations(
                request.getLargeClassCode(), request.getMiddleClassCode(), request.getSmallClassCode());
        return ResponseEntity.ok(saved);
    }

    // 저장된 관광지 전체 조회
    @GetMapping("/places")
    public ResponseEntity<List<Place>> getPlaces() {
        return ResponseEntity.ok(placeApiService.getAllPlaces());
    }

    // 저장된 식당 전체 조회
    @GetMapping("/restaurants")
    public ResponseEntity<List<Restaurant>> getRestaurants() {
        return ResponseEntity.ok(placeApiService.getAllRestaurants());
    }

    // 저장된 숙소 전체 조회
    @GetMapping("/accommodations")
    public ResponseEntity<List<Accommodation>> getAccommodations() {
        return ResponseEntity.ok(placeApiService.getAllAccommodations());
    }
}
