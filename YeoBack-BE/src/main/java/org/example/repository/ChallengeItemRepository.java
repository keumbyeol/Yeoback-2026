package org.example.repository;
import org.example.entity.ChallengeItem;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ChallengeItemRepository extends JpaRepository<ChallengeItem,Long> {
 List<ChallengeItem> findByChallenge_ChallengeIdOrderByDisplayOrderAscItemIdAsc(Long challengeId);
 boolean existsByChallenge_ChallengeIdAndItemCode(Long challengeId,String itemCode);
}
