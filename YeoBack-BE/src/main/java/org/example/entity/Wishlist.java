package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
        name = "wishlist",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_wishlist_user_place",
                        columnNames = {
                                "user_id",
                                "place_type",
                                "place_id"
                        }
                )
        }
)
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Wishlist {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long wishId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;

    @Column(
            name = "place_type",
            nullable = false,
            length = 20
    )
    private String placeType;

    @Column(
            name = "place_id",
            nullable = false
    )
    private Long placeId;
}