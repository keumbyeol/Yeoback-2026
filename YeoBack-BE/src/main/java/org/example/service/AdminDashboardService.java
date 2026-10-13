
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminDashboardDto;
import org.example.repository.UserRepository;
import org.example.repository.PlannerRepository;
import org.example.repository.PlaceRepository;
import org.example.repository.RestaurantRepository;
import org.example.repository.AccommodationRepository;
import org.example.repository.ChallengeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminDashboardService {

    private final UserRepository userRepository;
    private final PlannerRepository plannerRepository;
    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;
    private final ChallengeRepository challengeRepository;

    public AdminDashboardDto.Response getDashboard() {

        return AdminDashboardDto.Response.builder()
                .totalUsers(userRepository.count())
                .totalPlanners(plannerRepository.count())
                .totalPlaces(placeRepository.count())
                .totalRestaurants(restaurantRepository.count())
                .totalAccommodations(accommodationRepository.count())
                .totalChallenges(challengeRepository.count())
                .activeChallenges(challengeRepository.countByActiveTrue())
                .build();
    }
}
