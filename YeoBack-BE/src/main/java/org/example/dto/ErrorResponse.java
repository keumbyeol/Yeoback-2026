package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class ErrorResponse {
    //에러 발생 시간
    private final LocalDateTime timestamp=LocalDateTime.now();

    //http 상태 코드
    private  final int status;

    //에러 이름
    private final String error;

    //프론트엔드에 보여줄 에러 메시지
    private final String message;
}
