package org.example.repository;

import org.example.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface WishlistRepository
        extends JpaRepository<Wishlist, Long> {

    List<Wishlist> findByUser_Email(
            String email
    );


    boolean existsByUser_EmailAndPlaceTypeAndPlaceId(
            String email,
            String placeType,
            Long placeId
    );


    /**
     * 특정 장소의 전체 찜 수
     */
    long countByPlaceTypeAndPlaceId(
            String placeType,
            Long placeId
    );


    /**
     * 장소 타입별 찜 개수 집계
     *
     * PLACE
     * RESTAURANT
     * ACCOMMODATION
     */
    @Query("""
            SELECT
                w.placeId,
                COUNT(w)
            FROM Wishlist w
            WHERE w.placeType = :placeType
            GROUP BY w.placeId
            """)
    List<Object[]> countLikesByPlaceType(
            @Param("placeType")
            String placeType
    );
}