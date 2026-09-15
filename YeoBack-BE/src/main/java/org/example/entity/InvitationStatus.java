package org.example.entity;

public enum InvitationStatus {

    // 초대 대기
    PENDING,

    // 초대 수락
    ACCEPTED,

    // 초대 거절
    REJECTED,

    // 이메일 링크 등의 유효기간 만료
    EXPIRED
}