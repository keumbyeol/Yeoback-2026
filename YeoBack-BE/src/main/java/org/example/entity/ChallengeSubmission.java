package org.example.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity @Table(name="challenge_submissions",indexes={@Index(name="idx_submission_user_item",columnList="user_id,item_id"),@Index(name="idx_submission_status",columnList="status")})
@Getter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChallengeSubmission {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) @Column(name="submission_id") private Long submissionId;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="challenge_id",nullable=false) private Challenge challenge;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="item_id",nullable=false) private ChallengeItem item;
    @ManyToOne(fetch=FetchType.LAZY) @JoinColumn(name="user_id",nullable=false) private User user;
    @Column(name="image_url",nullable=false,length=1000) private String imageUrl;
    @Column(nullable=false,length=20) private String status;
    @Column(name="rejection_reason",length=500) private String rejectionReason;
    @Column(name="submitted_at",nullable=false) private LocalDateTime submittedAt;
    @Column(name="reviewed_at") private LocalDateTime reviewedAt;
    @PrePersist void prePersist(){if(submittedAt==null)submittedAt=LocalDateTime.now();if(status==null)status="PENDING";}
    public void approve(){status="APPROVED";rejectionReason=null;reviewedAt=LocalDateTime.now();}
    public void reject(String reason){status="REJECTED";rejectionReason=reason;reviewedAt=LocalDateTime.now();}
}
