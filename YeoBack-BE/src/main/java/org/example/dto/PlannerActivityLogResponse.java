package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PlannerActivityLogResponse {

    private Long logId;

    private Long plannerId;

    private Long userId;

    private String userName;

    private String actionType;

    private String targetType;

    private Long targetId;

    private String targetName;

    private LocalDateTime createdAt;
}