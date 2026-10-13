
package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "user_challenges",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_challenge",
                        columnNames = {"user_id", "challenge_id"}
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_challenge_id")
    private Long userChallengeId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "challenge_id", nullable = false)
    private Challenge challenge;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    public void complete() {
        if (this.completedAt == null) {
            this.completedAt = LocalDateTime.now();
        }
    }

    public void resetCompletion() {
        this.completedAt = null;
    }
}
