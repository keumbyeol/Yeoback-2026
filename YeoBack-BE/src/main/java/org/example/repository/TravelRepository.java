package org.example.repository;

import org.example.entity.Travel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TravelRepository extends JpaRepository<Travel, Long> {
    List<Travel> findByOwner_LoginId(String loginId);
    Optional<Travel> findByInviteCode(String inviteCode);
}
