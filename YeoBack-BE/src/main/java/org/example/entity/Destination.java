package org.example.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "destination")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Destination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long destId;

    @Column(nullable = false)
    private String name;

    private String category;

    private String address;

    private Double latitude;

    private Double longitude;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @OneToMany(mappedBy = "destination", cascade = CascadeType.ALL)
    private List<TravelDetail> travelDetails;

    @OneToMany(mappedBy = "destination", cascade = CascadeType.ALL)
    private List<Wishlist> wishlists;
}
