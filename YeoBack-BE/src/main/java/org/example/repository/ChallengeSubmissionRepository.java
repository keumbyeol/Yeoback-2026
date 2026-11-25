package org.example.repository;
import org.example.entity.ChallengeSubmission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ChallengeSubmissionRepository extends JpaRepository<ChallengeSubmission,Long> {
 List<ChallengeSubmission> findByUser_UserIdAndChallenge_ChallengeIdOrderBySubmittedAtDesc(Long userId,Long challengeId);
 List<ChallengeSubmission> findByChallenge_ChallengeIdOrderBySubmittedAtDesc(Long challengeId);
 List<ChallengeSubmission> findByStatusOrderBySubmittedAtAsc(String status);
 List<ChallengeSubmission> findAllByOrderBySubmittedAtDesc();
 boolean existsByItem_ItemId(Long itemId);
}
