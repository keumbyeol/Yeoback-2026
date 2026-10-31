package org.example.service;

import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
@RequiredArgsConstructor
public class PlannerRealtimeService {

    private final SimpMessagingTemplate messagingTemplate;


    /**
     * 플래너의 일정(TravelDetail)이 변경되었음을
     * 현재 해당 플래너를 보고 있는 사용자들에게 알린다.
//     *
//     * @Transactional 내부에서 호출된 경우에는
     * DB 트랜잭션 COMMIT이 완료된 뒤 WebSocket 메시지를 전송한다.
     */
    public void sendDetailChanged(
            Long plannerId
    ) {

        sendAfterCommit(
                () -> {

                    System.out.println(
                            "[PlannerRealtime] DETAIL_CHANGED plannerId="
                                    + plannerId
                    );


                    messagingTemplate.convertAndSend(
                            "/topic/planners/"
                                    + plannerId
                                    + "/changes",

                            new PlannerChangeMessage(
                                    "DETAIL_CHANGED",
                                    plannerId
                            )
                    );
                }
        );
    }


    /**
     * 플래너의 노트가 변경되었음을 알린다.
     *
     * @Transactional 내부에서 호출된 경우에는
     * DB 트랜잭션 COMMIT이 완료된 뒤 WebSocket 메시지를 전송한다.
     */
    public void sendNoteChanged(
            Long plannerId
    ) {

        sendAfterCommit(
                () -> {

                    System.out.println(
                            "[PlannerRealtime] NOTE_CHANGED plannerId="
                                    + plannerId
                    );


                    messagingTemplate.convertAndSend(
                            "/topic/planners/"
                                    + plannerId
                                    + "/changes",

                            new PlannerChangeMessage(
                                    "NOTE_CHANGED",
                                    plannerId
                            )
                    );
                }
        );
    }


    /**
     * 현재 활성 트랜잭션이 있으면 COMMIT 성공 이후 실행.
     * 트랜잭션 없이 호출된 경우에는 즉시 실행한다.
     */
    private void sendAfterCommit(
            Runnable action
    ) {

        if (
                TransactionSynchronizationManager
                        .isSynchronizationActive()
                        &&
                        TransactionSynchronizationManager
                                .isActualTransactionActive()
        ) {

            TransactionSynchronizationManager
                    .registerSynchronization(
                            new TransactionSynchronization() {

                                @Override
                                public void afterCommit() {
                                    action.run();
                                }
                            }
                    );

            return;
        }


        action.run();
    }


    public record PlannerChangeMessage(
            String type,
            Long plannerId
    ) {
    }
}
