package org.example.repository;

import org.example.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    Optional<Restaurant> findByExternalPlaceId(String externalPlaceId);
    boolean existsByExternalPlaceId(String externalPlaceId);

    @Query("""
    SELECT r FROM Restaurant r
    WHERE (:keyword IS NULL OR r.resName LIKE %:keyword%)
      AND (:region IS NULL OR r.address LIKE CONCAT(:region, '%'))
    """)
    List<Restaurant> search(@Param("keyword") String keyword, @Param("region") String region);
}