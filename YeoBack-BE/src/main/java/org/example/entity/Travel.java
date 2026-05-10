package org.example.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.util.List;

@Entity
@Table(name = "travel")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Travel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long travelId;

    @Column(nullable = false)
    private String title;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "invite_code", unique = true)
    private String inviteCode;

    @OneToMany(mappedBy = "travel", cascade = CascadeType.ALL)
    private List<TravelGroup> travelGroups;

    @OneToMany(mappedBy = "travel", cascade = CascadeType.ALL)
    private List<TravelDetail> travelDetails;
}
