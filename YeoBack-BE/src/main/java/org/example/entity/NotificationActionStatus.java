package org.example.entity;

public enum NotificationActionStatus {

    // 수락/거절이 필요 없는 일반 알림
    NONE,

    // 아직 응답하지 않은 요청
    PENDING,

    // 수락한 요청
    ACCEPTED,

    // 거절한 요청
    REJECTED
}