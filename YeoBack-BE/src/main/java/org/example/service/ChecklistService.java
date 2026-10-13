package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.ChecklistDto;
import org.example.entity.Checklist;
import org.example.entity.Planner;
import org.example.repository.ChecklistRepository;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChecklistService {
    private static final List<String> DEFAULT_ITEMS = List.of(
            "신분증 및 여권 확인", "교통편 예약 확인", "숙소 예약 확인",
            "여행 일정 확인", "충전기 및 보조배터리 챙기기", "상비약 챙기기"
    );

    private final ChecklistRepository checklistRepository;
    private final PlannerRepository plannerRepository;
    private final PlannerMemberRepository plannerMemberRepository;

    private Planner requireMember(Long plannerId, String email) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new IllegalArgumentException("플래너를 찾을 수 없습니다."));
        if (!plannerMemberRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, email))
            throw new SecurityException("플래너에 접근할 권한이 없습니다.");
        return planner;
    }

    private String validContent(String value) {
        if (value == null || value.isBlank() || value.trim().length() > 255)
            throw new IllegalArgumentException("항목은 1~255자로 입력해야 합니다.");
        return value.trim();
    }

    private ChecklistDto.Response toResponse(Checklist item) {
        return new ChecklistDto.Response(item.getChecklistId(), item.getPlanner().getPlannerId(),
                item.getContent(), item.isChecked(), item.getSortOrder());
    }

    @Transactional
    public List<ChecklistDto.Response> getItems(Long plannerId, String email) {
        Planner planner = requireMember(plannerId, email);
        // 삭제된 항목도 DB에 남겨 기본 항목이 재생성되지 않도록 한다.
        if (!checklistRepository.existsByPlanner_PlannerId(plannerId)) {
            for (int i = 0; i < DEFAULT_ITEMS.size(); i++) {
                checklistRepository.save(Checklist.builder()
                        .planner(planner).content(DEFAULT_ITEMS.get(i)).sortOrder(i).build());
            }
        }
        return checklistRepository.findByPlanner_PlannerIdAndDeletedFalseOrderBySortOrderAscChecklistIdAsc(plannerId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public ChecklistDto.Response addItem(Long plannerId, String email, ChecklistDto.CreateRequest request) {
        Planner planner = requireMember(plannerId, email);
        // 기본 항목 초기화를 보장한 뒤 새 항목을 추가한다.
        List<ChecklistDto.Response> current = getItems(plannerId, email);
        int nextOrder = current.stream().mapToInt(ChecklistDto.Response::sortOrder).max().orElse(-1) + 1;
        Checklist item = checklistRepository.save(Checklist.builder()
                .planner(planner).content(validContent(request.content())).sortOrder(nextOrder).build());
        return toResponse(item);
    }

    @Transactional
    public ChecklistDto.Response updateItem(Long plannerId, Long checklistId, String email, ChecklistDto.UpdateRequest request) {
        requireMember(plannerId, email);
        Checklist item = checklistRepository.findByChecklistIdAndPlanner_PlannerIdAndDeletedFalse(checklistId, plannerId)
                .orElseThrow(() -> new IllegalArgumentException("체크리스트 항목을 찾을 수 없습니다."));
        item.update(request.content() == null ? null : validContent(request.content()), request.checked());
        return toResponse(item);
    }

    @Transactional
    public void deleteItem(Long plannerId, Long checklistId, String email) {
        requireMember(plannerId, email);
        Checklist item = checklistRepository.findByChecklistIdAndPlanner_PlannerIdAndDeletedFalse(checklistId, plannerId)
                .orElseThrow(() -> new IllegalArgumentException("체크리스트 항목을 찾을 수 없습니다."));
        item.markDeleted();
    }
}
