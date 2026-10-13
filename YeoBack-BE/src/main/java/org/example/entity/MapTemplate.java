
package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "map_templates")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MapTemplate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "map_template_id")
    private Long mapTemplateId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 500)
    private String description;

    @Column(name = "background_image_url", length = 1000)
    private String backgroundImageUrl;

    @Column(name = "view_box", nullable = false, length = 100)
    @Builder.Default
    private String viewBox = "0 0 1000 1000";

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(
            mappedBy = "mapTemplate",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    @Builder.Default
    private List<MapRegion> regions = new ArrayList<>();

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public void update(
            String name,
            String description,
            String backgroundImageUrl,
            String viewBox
    ) {
        this.name = name;
        this.description = description;
        this.backgroundImageUrl = backgroundImageUrl;
        this.viewBox = viewBox;
    }
}
