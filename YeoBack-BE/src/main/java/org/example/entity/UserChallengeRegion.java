
package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "user_challenge_regions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_user_challenge_region",
                        columnNames = {"user_id", "region_id"}
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserChallengeRegion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_challenge_region_id")
    private Long userChallengeRegionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id", nullable = false)
    private ChallengeRegion challengeRegion;

    @Column(name = "revealed_at", nullable = false, updatable = false)
    private LocalDateTime revealedAt;

    @PrePersist
    protected void onCreate() {
        if (this.revealedAt == null) {
            this.revealedAt = LocalDateTime.now();
        }
    }
}
