package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "challenges")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Challenge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "challenge_id")
    private Long challengeId;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(length = 500)
    private String description;

    @Column(name = "challenge_type", nullable = false, length = 30)
    private String challengeType;

    @Column(name = "target_count", nullable = false)
    private Integer targetCount;

    @Column(name = "badge_image_url", length = 1000)
    private String badgeImageUrl;

    @Column(name = "cover_image_url", length = 1000)
    private String coverImageUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "map_template_id")
    private MapTemplate mapTemplate;

    @Column(nullable = false)
    @Builder.Default
    private boolean active = true;

    @OneToMany(
            mappedBy = "challenge",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<ChallengeRegion> regions = new ArrayList<>();

    public void update(
            String title,
            String description,
            String challengeType,
            Integer targetCount,
            String badgeImageUrl,
            String coverImageUrl
    ) {
        this.title = title;
        this.description = description;
        this.challengeType = challengeType;
        this.targetCount = targetCount;
        this.badgeImageUrl = badgeImageUrl;
        this.coverImageUrl = coverImageUrl;
    }

    public void updateMapTemplate(MapTemplate mapTemplate) {
        this.mapTemplate = mapTemplate;
    }

    public void updateActive(boolean active) {
        this.active = active;
    }
}
