
package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "challenge_regions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_challenge_region",
                        columnNames = {"challenge_id", "region_code"}
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChallengeRegion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "region_id")
    private Long regionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "challenge_id", nullable = false)
    private Challenge challenge;

    @Column(name = "region_code", nullable = false, length = 30)
    private String regionCode;

    @Column(name = "region_name", nullable = false, length = 100)
    private String regionName;

    @Column(name = "display_order")
    private Integer displayOrder;

    public void update(
            String regionName,
            Integer displayOrder
    ) {
        this.regionName = regionName;
        this.displayOrder = displayOrder;
    }
}
