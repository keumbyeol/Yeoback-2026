package org.example.repository;

import org.example.entity.Accommodation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;


public interface AccommodationRepository
        extends JpaRepository<Accommodation, Long> {

    Optional<Accommodation> findByExternalPlaceId(
            String externalPlaceId
    );


    boolean existsByExternalPlaceId(
            String externalPlaceId
    );


    @Query("""
        SELECT a
        FROM Accommodation a
        WHERE (
            :keyword IS NULL
            OR a.accName LIKE %:keyword%
            OR a.address LIKE %:keyword%
        )
        AND (
            :region IS NULL
            OR a.address LIKE CONCAT(:region, '%')
        )
        """)
    List<Accommodation> search(
            @Param("keyword") String keyword,
            @Param("region") String region
    );
}