package org.example.repository;

import org.example.entity.SettlementPaymentRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface SettlementPaymentRequestRepository extends JpaRepository<SettlementPaymentRequest,Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<SettlementPaymentRequest> findByNotificationId(Long notificationId);
    List<SettlementPaymentRequest> findByPlannerIdAndKindAndTargetIdAndState(
            Long plannerId,SettlementPaymentRequest.Kind kind,Long targetId,SettlementPaymentRequest.State state);
}
