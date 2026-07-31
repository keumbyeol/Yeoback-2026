package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.SearchDto;
import org.example.entity.Accommodation;
import org.example.entity.Place;
import org.example.entity.Restaurant;
import org.example.repository.AccommodationRepository;
import org.example.repository.PlaceRepository;
import org.example.repository.RestaurantRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SearchService {

    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;

    // category: null이면 전체, "PLACE"/"RESTAURANT"/"ACCOMMODATION" 중 하나면 해당 타입만
    @Transactional(readOnly = true)
    public List<SearchDto.Response> search(String keyword, String region, String category) {
        String kw = blankToNull(keyword);
        String rg = blankToNull(region);
        List<SearchDto.Response> result = new ArrayList<>();

        if (category == null || category.equalsIgnoreCase("PLACE")) {
            for (Place p : placeRepository.search(kw, rg)) {
                result.add(new SearchDto.Response(
                        "PLACE", p.getPlaceId(), p.getPlaceName(), p.getCategory(),
                        p.getAddress(), p.getLatitude(), p.getLongitude(), p.getPlaceImageUrl()
                ));
            }
        }

        if (category == null || category.equalsIgnoreCase("RESTAURANT")) {
            for (Restaurant r : restaurantRepository.search(kw, rg)) {
                result.add(new SearchDto.Response(
                        "RESTAURANT", r.getResId(), r.getResName(), r.getCategory(),
                        r.getAddress(), r.getLatitude(), r.getLongitude(), r.getPlaceImageUrl()
                ));
            }
        }

        if (category == null || category.equalsIgnoreCase("ACCOMMODATION")) {
            for (Accommodation a : accommodationRepository.search(kw, rg)) {
                result.add(new SearchDto.Response(
                        "ACCOMMODATION", a.getAccId(), a.getAccName(), a.getCategory(),
                        a.getAddress(), a.getLatitude(), a.getLongitude(), a.getPlaceImageUrl()
                ));
            }
        }

        return result;
    }

    private String blankToNull(String v) {
        return (v == null || v.isBlank()) ? null : v;
    }
}