package org.example.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "settlement_payment_requests", indexes = {
        @Index(name="idx_payment_request_target", columnList="planner_id,request_type,target_id")
})
@Getter @NoArgsConstructor(access=AccessLevel.PROTECTED)
public class SettlementPaymentRequest {
    public enum Kind { TRANSFER, CONTRIBUTION }
    public enum State { PENDING, ACCEPTED, REJECTED, CANCELLED }
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY)
    private Long id;
    @Column(name="planner_id",nullable=false) private Long plannerId;
    @Enumerated(EnumType.STRING) @Column(name="request_type",nullable=false,length=30)
    private Kind kind;
    @Column(name="target_id",nullable=false) private Long targetId;
    @Column(name="sender_user_id",nullable=false) private Long senderUserId;
    @Column(name="receiver_user_id",nullable=false) private Long receiverUserId;
    @Column(nullable=false) private Long amount;
    @Column(name="notification_id",unique=true) private Long notificationId;
    @Enumerated(EnumType.STRING) @Column(nullable=false,length=20)
    private State state=State.PENDING;
    @Column(name="created_at",nullable=false) private LocalDateTime createdAt;
    @PrePersist void created(){if(createdAt==null)createdAt=LocalDateTime.now();}
    public SettlementPaymentRequest(Long plannerId,Kind kind,Long targetId,Long senderUserId,Long receiverUserId,Long amount){
        this.plannerId=plannerId;this.kind=kind;this.targetId=targetId;
        this.senderUserId=senderUserId;this.receiverUserId=receiverUserId;this.amount=amount;
    }
    public void linkNotification(Long id){notificationId=id;}
    public void accept(){state=State.ACCEPTED;}
    public void reject(){state=State.REJECTED;}
    public void cancel(){state=State.CANCELLED;}
}
