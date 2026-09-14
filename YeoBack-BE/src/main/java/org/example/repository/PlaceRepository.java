package org.example.repository;

import org.example.entity.Place;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PlaceRepository extends JpaRepository<Place, Long> {

    Optional<Place> findByExternalPlaceId(
            String externalPlaceId
    );

    boolean existsByExternalPlaceId(
            String externalPlaceId
    );

    @Query("""
            SELECT p
            FROM Place p
            WHERE (:keyword IS NULL OR p.placeName LIKE %:keyword%)
              AND (:region IS NULL OR p.address LIKE CONCAT(:region, '%'))
              AND (:placeCategory IS NULL OR p.category = :placeCategory)
            """)
    List<Place> search(
            @Param("keyword")
            String keyword,

            @Param("region")
            String region,

            @Param("placeCategory")
            String placeCategory
    );
}