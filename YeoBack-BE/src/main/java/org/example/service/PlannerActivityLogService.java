package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerActivityLogResponse;
import org.example.entity.Planner;
import org.example.entity.PlannerActivityLog;
import org.example.entity.User;
import org.example.repository.PlannerActivityLogRepository;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.example.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PlannerActivityLogService {
    private final PlannerActivityLogRepository activityLogRepository;
    private final PlannerRepository plannerRepository;
    private final UserRepository userRepository;
    private final PlannerMemberRepository plannerMemberRepository;

    @Transactional
    public void recordScheduleActivity(Long plannerId, Long userId,
                                       PlannerActivityLog.ActionType actionType, Long scheduleId, String scheduleName) {
        recordActivity(plannerId, userId, actionType,
                PlannerActivityLog.TargetType.SCHEDULE, scheduleId, scheduleName, "이름 없는 일정");
    }

    @Transactional
    public void recordGroupFundActivity(Long plannerId, Long userId,
                                        PlannerActivityLog.ActionType actionType, Long groupId, String groupName) {
        recordActivity(plannerId, userId, actionType,
                PlannerActivityLog.TargetType.GROUP_FUND, groupId, groupName, "공동경비");
    }

    @Transactional
    public void recordPersonalAdvanceActivity(Long plannerId, Long userId,
                                              PlannerActivityLog.ActionType actionType, Long expenseId, String expenseName) {
        recordActivity(plannerId, userId, actionType,
                PlannerActivityLog.TargetType.PERSONAL_ADVANCE, expenseId, expenseName, "선결제");
    }

    private void recordActivity(Long plannerId, Long userId,
                                PlannerActivityLog.ActionType actionType, PlannerActivityLog.TargetType targetType,
                                Long targetId, String name, String fallbackName) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new IllegalArgumentException("플래너를 찾을 수 없습니다."));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        if (!plannerMemberRepository.existsByPlanner_PlannerIdAndUser_UserId(plannerId, userId)) {
            throw new SecurityException("플래너에 접근할 권한이 없습니다.");
        }
        if (actionType == null) throw new IllegalArgumentException("활동 유형이 필요합니다.");
        String targetName = name == null || name.isBlank() ? fallbackName : name.trim();
        if (targetName.length() > 255) targetName = targetName.substring(0, 255);
        activityLogRepository.save(PlannerActivityLog.builder()
                .planner(planner).user(user).actionType(actionType)
                .targetType(targetType).targetId(targetId).targetName(targetName).build());
    }

    @Transactional(readOnly = true)
    public List<PlannerActivityLogResponse> getRecentActivities(Long plannerId, Long userId, int limit) {
        plannerRepository.findById(plannerId)
                .orElseThrow(() -> new IllegalArgumentException("플래너를 찾을 수 없습니다."));
        if (!plannerMemberRepository.existsByPlanner_PlannerIdAndUser_UserId(plannerId, userId)) {
            throw new SecurityException("플래너에 접근할 권한이 없습니다.");
        }
        int safeLimit = Math.max(1, Math.min(limit, 50));
        return activityLogRepository
                .findByPlanner_PlannerIdOrderByCreatedAtDescLogIdDesc(plannerId, PageRequest.of(0, safeLimit))
                .stream().map(this::toResponse).toList();
    }

    private PlannerActivityLogResponse toResponse(PlannerActivityLog log) {
        return PlannerActivityLogResponse.builder()
                .logId(log.getLogId())
                .plannerId(log.getPlanner().getPlannerId())
                .userId(log.getUser().getUserId())
                .userName(log.getUser().getNickname())
                .actionType(log.getActionType().name())
                .targetType(log.getTargetType().name())
                .targetId(log.getTargetId())
                .targetName(log.getTargetName())
                .createdAt(log.getCreatedAt())
                .build();
    }

    @Transactional
    public void deleteAllByPlanner(Long plannerId) {
        activityLogRepository.deleteByPlanner_PlannerId(plannerId);
    }
}
