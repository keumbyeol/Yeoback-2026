package org.example.repository;

import org.example.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByUser_Email(String email);

    boolean existsByUser_EmailAndPlaceTypeAndPlaceId(String email, String placeType, Long placeId);
}
