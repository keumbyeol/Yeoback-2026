package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "guidebook")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Guidebook {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long guideId;

    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String category;
}
