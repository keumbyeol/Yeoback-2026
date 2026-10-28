package org.example.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "user_accounts",
        indexes = {
                @Index(
                        name = "idx_user_account_user",
                        columnList = "user_id"
                )
        }
)
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class UserAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_id")
    private Long accountId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "user_id",
            nullable = false
    )
    private User user;

    // 은행명
    @Column(
            name = "bank_name",
            nullable = false,
            length = 50
    )
    private String bankName;

    // AES 암호화된 계좌번호
    @Column(
            name = "account_number",
            nullable = false,
            length = 512
    )
    private String accountNumber;

    // 예금주
    @Column(
            name = "account_holder",
            nullable = false,
            length = 50
    )
    private String accountHolder;

    // 대표 계좌 여부
    @Builder.Default
    @Column(
            name = "is_primary",
            nullable = false
    )
    private boolean primaryAccount = false;

    @Column(
            name = "created_at",
            nullable = false,
            updatable = false
    )
    private LocalDateTime createdAt;

    @Column(
            name = "updated_at",
            nullable = false
    )
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}