package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "wishlist")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Wishlist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long wishId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "place_type", nullable = false, length = 20)
    private String placeType; // "PLACE" / "RESTAURANT" / "ACCOMMODATION"

    @Column(name = "place_id", nullable = false)
    private Long placeId; // Place/Restaurant/Accommodation 각 테이블의 PK
}