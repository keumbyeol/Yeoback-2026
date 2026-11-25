package org.example.entity;
import jakarta.persistence.*;
import lombok.*;
import java.util.*;
@Entity @Table(name="challenges") @Getter @NoArgsConstructor @AllArgsConstructor @Builder
public class Challenge {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="challenge_id") private Long challengeId;
    @Column(nullable=false,length=100) private String title;
    @Column(length=500) private String description;
    @Column(name="challenge_type",nullable=false,length=30) private String challengeType;
    @Column(name="target_count",nullable=false) private Integer targetCount;
    @Column(name="badge_image_url",length=1000) private String badgeImageUrl;
    @Column(name="cover_image_url",length=1000) private String coverImageUrl;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="map_template_id") private MapTemplate mapTemplate;
    @Column(nullable=false) @Builder.Default private boolean active=true;
    @OneToMany(mappedBy="challenge",cascade=CascadeType.ALL,orphanRemoval=true) @Builder.Default private List<ChallengeRegion> regions=new ArrayList<>();
    @OneToMany(mappedBy="challenge",cascade=CascadeType.ALL,orphanRemoval=true) @Builder.Default private List<ChallengeItem> items=new ArrayList<>();
    public void update(String title,String description,String type,Integer target,String badge,String cover){this.title=title;this.description=description;this.challengeType=type;this.targetCount=target;this.badgeImageUrl=badge;this.coverImageUrl=cover;}
    public void updateMapTemplate(MapTemplate template){this.mapTemplate=template;}
    public void updateActive(boolean active){this.active=active;}
}
