package org.example.repository;

import org.example.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    Optional<Restaurant> findByExternalPlaceId(String externalPlaceId);
    boolean existsByExternalPlaceId(String externalPlaceId);
    List<Restaurant> findByCategory(String category);
    List<Restaurant> findByResNameContaining(String keyword);
}
