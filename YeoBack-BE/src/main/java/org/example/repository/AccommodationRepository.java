package org.example.repository;

import org.example.entity.Accommodation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AccommodationRepository extends JpaRepository<Accommodation, Long> {
    Optional<Accommodation> findByExternalHotelNo(String externalHotelNo);
    boolean existsByExternalHotelNo(String externalHotelNo);
    List<Accommodation> findByAccType(String accType);
    List<Accommodation> findByAccNameContaining(String keyword);
}
