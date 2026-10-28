package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.service.SettlementPaymentWorkflowService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController @RequiredArgsConstructor
public class SettlementPaymentNotificationController {
    private final SettlementPaymentWorkflowService workflow;
    @PostMapping("/api/planners/{plannerId}/settlement/transfers/{transferId}/send-request")
    public ResponseEntity<Map<String,Long>> sendTransfer(@PathVariable Long plannerId,@PathVariable Long transferId,Authentication auth){
        return ResponseEntity.ok(Map.of("requestId",workflow.sendTransfer(plannerId,transferId,auth.getName())));
    }
    @PostMapping("/api/planners/{plannerId}/settlement/contributions/{contributionId}/send-request")
    public ResponseEntity<Map<String,Long>> sendContribution(@PathVariable Long plannerId,@PathVariable Long contributionId,Authentication auth){
        return ResponseEntity.ok(Map.of("requestId",workflow.sendContribution(plannerId,contributionId,auth.getName())));
    }
    @PatchMapping("/api/notifications/{notificationId}/accept")
    public ResponseEntity<Void> accept(@PathVariable Long notificationId,Authentication auth){
        workflow.accept(notificationId,auth.getName());return ResponseEntity.noContent().build();
    }
    @PatchMapping("/api/notifications/{notificationId}/reject")
    public ResponseEntity<Void> reject(@PathVariable Long notificationId,Authentication auth){
        workflow.reject(notificationId,auth.getName());return ResponseEntity.noContent().build();
    }
}
