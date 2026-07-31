package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.entity.Restaurant;
import org.example.service.RestaurantApiService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/restaurants")
@RequiredArgsConstructor
public class RestaurantApiController {

    private final RestaurantApiService restaurantApiService;

    // 예: POST /api/admin/restaurants/collect?keyword=강남&pageNo=1&numOfRows=20
    @PostMapping("/collect")
    public List<Restaurant> collect(
            @RequestParam String keyword,
            @RequestParam(defaultValue = "1") int pageNo,
            @RequestParam(defaultValue = "20") int numOfRows
    ) {
        return restaurantApiService.collectAndSave(keyword, pageNo, numOfRows);
    }
}