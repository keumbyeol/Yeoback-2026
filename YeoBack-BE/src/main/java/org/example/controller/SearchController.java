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


    // -------------------------------------------------------------------------
    // 통합 검색
    // -------------------------------------------------------------------------

    /**
     * 예:
     *
     * /api/search
     *
     * /api/search?type=PLACE
     *
     * /api/search?type=PLACE&region=서울
     *
     * /api/search
     * ?type=PLACE
     * &region=서울
     * &placeCategory=문화시설
     * &imageOnly=true
     * &sort=popular
     */
    @GetMapping
    public ResponseEntity<List<SearchDto.Response>> search(

            @RequestParam(required = false)
            String keyword,

            @RequestParam(required = false)
            String region,

            @RequestParam(required = false)
            String type,

            @RequestParam(required = false)
            String placeCategory,

            @RequestParam(
                    required = false,
                    defaultValue = "false"
            )
            Boolean imageOnly,

            @RequestParam(
                    required = false,
                    defaultValue = "default"
            )
            String sort
    ) {

        return ResponseEntity.ok(
                searchService.search(
                        keyword,
                        region,
                        type,
                        placeCategory,
                        imageOnly,
                        sort
                )
        );
    }


    // -------------------------------------------------------------------------
    // 관광지
    // -------------------------------------------------------------------------

    /**
     * 예:
     *
     * /api/search/places
     *
     * /api/search/places?region=서울
     *
     * /api/search/places?placeCategory=문화시설
     *
     * /api/search/places
     * ?region=서울
     * &placeCategory=문화시설
     * &imageOnly=true
     * &sort=popular
     */
    @GetMapping("/places")
    public ResponseEntity<List<SearchDto.Response>> getAllPlaces(

            @RequestParam(required = false)
            String region,

            @RequestParam(required = false)
            String placeCategory,

            @RequestParam(
                    required = false,
                    defaultValue = "false"
            )
            Boolean imageOnly,

            @RequestParam(
                    required = false,
                    defaultValue = "default"
            )
            String sort
    ) {

        return ResponseEntity.ok(
                searchService.search(
                        null,
                        region,
                        "PLACE",
                        placeCategory,
                        imageOnly,
                        sort
                )
        );
    }


    // -------------------------------------------------------------------------
    // 음식점
    // -------------------------------------------------------------------------

    /**
     * 예:
     *
     * /api/search/restaurants
     *
     * /api/search/restaurants?region=서울
     *
     * /api/search/restaurants
     * ?region=서울
     * &imageOnly=true
     * &sort=popular
     */
    @GetMapping("/restaurants")
    public ResponseEntity<List<SearchDto.Response>> getAllRestaurants(

            @RequestParam(required = false)
            String region,

            @RequestParam(
                    required = false,
                    defaultValue = "false"
            )
            Boolean imageOnly,

            @RequestParam(
                    required = false,
                    defaultValue = "default"
            )
            String sort
    ) {

        return ResponseEntity.ok(
                searchService.search(
                        null,
                        region,
                        "RESTAURANT",
                        null,
                        imageOnly,
                        sort
                )
        );
    }


    // -------------------------------------------------------------------------
    // 숙박
    // -------------------------------------------------------------------------

    /**
     * 예:
     *
     * /api/search/accommodations
     *
     * /api/search/accommodations?region=부산
     *
     * /api/search/accommodations
     * ?region=부산
     * &imageOnly=true
     * &sort=popular
     */
    @GetMapping("/accommodations")
    public ResponseEntity<List<SearchDto.Response>> getAllAccommodations(

            @RequestParam(required = false)
            String region,

            @RequestParam(
                    required = false,
                    defaultValue = "false"
            )
            Boolean imageOnly,

            @RequestParam(
                    required = false,
                    defaultValue = "default"
            )
            String sort
    ) {

        return ResponseEntity.ok(
                searchService.search(
                        null,
                        region,
                        "ACCOMMODATION",
                        null,
                        imageOnly,
                        sort
                )
        );
    }
}