package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "accommodations")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Accommodation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long accId;

    @Column(name = "acc_name", nullable = false)
    private String accName;

    private Double rating;

    @Column(length = 255)
    private String address;

    private Double latitude;

    private Double longitude;

    @Column(name = "is_liked")
    @Builder.Default
    private Boolean isLiked = false;

    @Column(name = "acc_type", length = 50)
    private String accType;

    @Column(name = "check_in_out", length = 50)
    private String checkInOut;

    // 라쿠텐 트래블 호텔 번호(hotelNo), 중복 저장 방지용
    @Column(name = "external_hotel_no", unique = true, length = 50)
    private String externalHotelNo;

    public void updateLike(Boolean isLiked) {
        this.isLiked = isLiked;
    }
}
