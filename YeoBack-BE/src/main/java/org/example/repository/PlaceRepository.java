package org.example.repository;

import org.example.entity.Place;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PlaceRepository extends JpaRepository<Place, Long> {
    Optional<Place> findByExternalPlaceId(String externalPlaceId);
    boolean existsByExternalPlaceId(String externalPlaceId);
    List<Place> findByCategory(String category);
    List<Place> findByPlaceNameContaining(String keyword);
}
