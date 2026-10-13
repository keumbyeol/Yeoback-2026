
package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "map_regions",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_map_template_region",
                        columnNames = {"map_template_id", "region_code"}
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MapRegion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "map_region_id")
    private Long mapRegionId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "map_template_id", nullable = false)
    private MapTemplate mapTemplate;

    @Column(name = "region_code", nullable = false, length = 30)
    private String regionCode;

    @Column(name = "region_name", nullable = false, length = 100)
    private String regionName;

    @Lob
    @Column(name = "svg_path", nullable = false, columnDefinition = "LONGTEXT")
    private String svgPath;

    @Column(name = "illustration_image_url", length = 1000)
    private String illustrationImageUrl;

    @Column(name = "fill_color", length = 20)
    private String fillColor;

    @Column(name = "display_order")
    private Integer displayOrder;

    public void update(
            String regionName,
            String svgPath,
            String illustrationImageUrl,
            String fillColor,
            Integer displayOrder
    ) {
        this.regionName = regionName;
        this.svgPath = svgPath;
        this.illustrationImageUrl = illustrationImageUrl;
        this.fillColor = fillColor;
        this.displayOrder = displayOrder;
    }
}
