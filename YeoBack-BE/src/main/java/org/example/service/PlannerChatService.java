package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerChatDto;
import org.example.entity.Planner;
import org.example.entity.PlannerMember;
import org.example.entity.TravelDetail;
import org.example.entity.User;
import org.example.repository.PlannerMemberRepository;
import org.example.repository.PlannerRepository;
import org.example.repository.TravelDetailRepository;
import org.example.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.server.ResponseStatusException;

import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PlannerChatService {

    private final UserRepository userRepository;
    private final PlannerMemberRepository plannerMemberRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final PlannerRepository plannerRepository;

    @Value("${ai.python.base-url:http://127.0.0.1:8001}")
    private String pythonBaseUrl;

    @Value("${ai.internal.api-key:}")
    private String internalApiKey;

    // =====================================================
    // AI 챗봇
    // POST /api/planners/{plannerId}/ai/chat
    // =====================================================

    public PlannerChatDto.Response chat(
            Long plannerId,
            String email,
            PlannerChatDto.Request request
    ) {

        if (plannerId == null || plannerId <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "잘못된 플래너 ID입니다."
            );
        }

        if (request == null
                || request.getMessage() == null
                || request.getMessage().isBlank()
                || request.getMessage().length() > 3000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "질문은 1~3000자로 입력해 주세요."
            );
        }

        List<PlannerChatDto.HistoryMessage> history =
                request.getHistory();

        if (history != null) {

            if (history.size() > 10) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "대화 기록은 최대 10개까지 전달할 수 있습니다."
                );
            }

            for (PlannerChatDto.HistoryMessage item : history) {

                if (item == null
                        || item.getContent() == null
                        || item.getContent().isBlank()
                        || item.getContent().length() > 2000
                        || !(
                        "user".equals(item.getRole())
                                || "assistant".equals(item.getRole())
                )) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "대화 기록 형식이 올바르지 않습니다."
                    );
                }
            }
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "사용자를 찾을 수 없습니다."
                        )
                );

        validateMembership(plannerId, email);

        if (internalApiKey == null || internalApiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "AI 내부 인증 키가 설정되지 않았습니다."
            );
        }

        PlannerChatDto.PythonRequest pythonRequest =
                new PlannerChatDto.PythonRequest();

        pythonRequest.setPlannerId(plannerId);
        pythonRequest.setUserId(user.getUserId());
        pythonRequest.setMessage(request.getMessage().trim());
        pythonRequest.setHistory(
                history == null ? List.of() : history
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("X-Internal-AI-Key", internalApiKey);

        HttpEntity<PlannerChatDto.PythonRequest> entity =
                new HttpEntity<>(pythonRequest, headers);

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(5000);
        factory.setReadTimeout(120000);

        RestTemplate restTemplate = new RestTemplate(factory);

        try {

            ResponseEntity<PlannerChatDto.Response> response =
                    restTemplate.exchange(
                            pythonBaseUrl.replaceAll("/+$", "")
                                    + "/api/ai/planner/chat",
                            HttpMethod.POST,
                            entity,
                            PlannerChatDto.Response.class
                    );

            if (response.getBody() == null) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_GATEWAY,
                        "AI 서버 응답이 비어 있습니다."
                );
            }

            return response.getBody();

        } catch (HttpStatusCodeException ex) {

            if (ex.getStatusCode().value() == 404) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "플래너를 찾을 수 없습니다."
                );
            }

            if (ex.getStatusCode().value() == 400
                    || ex.getStatusCode().value() == 422) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "AI 요청 데이터가 올바르지 않습니다."
                );
            }

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "AI 서버에서 답변을 생성하지 못했습니다."
            );

        } catch (ResourceAccessException ex) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "AI 서버에 연결할 수 없거나 응답 시간이 초과되었습니다."
            );
        }
    }

    // =====================================================
    // AI 일정 변경 적용
    // POST /api/planners/{plannerId}/ai/apply
    // =====================================================

    @Transactional
    public PlannerChatDto.ApplyResponse apply(
            Long plannerId,
            String email,
            PlannerChatDto.ApplyRequest request
    ) {

        if (plannerId == null || plannerId <= 0) {
            bad("잘못된 플래너 ID입니다.");
        }

        if (request == null
                || request.getProposedChanges() == null
                || request.getProposedChanges().isEmpty()
                || request.getProposedChanges().size() > 100) {

            bad("변경안은 1~100개여야 합니다.");
        }

        if (request.getExpectedDetails() == null) {
            bad("변경 전 일정 정보(expectedDetails)가 필요합니다.");
        }

        userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "사용자를 찾을 수 없습니다."
                        )
                );

        validateMembership(plannerId, email);

        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "플래너를 찾을 수 없습니다."
                        )
                );

        // 현재 DB 일정 조회
        List<TravelDetail> all = new ArrayList<>(
                travelDetailRepository
                        .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                                plannerId
                        )
        );

        // =================================================
        // 변경 전 일정과 현재 일정 비교
        // =================================================

        Map<Long, String> actual = new HashMap<>();

        for (TravelDetail detail : all) {
            actual.put(
                    detail.getDetailId(),
                    detail.getDayNumber() + ":" + detail.getTravelOrder()
            );
        }

        Map<Long, String> expected = new HashMap<>();

        for (PlannerChatDto.ExpectedDetail detail :
                request.getExpectedDetails()) {

            if (detail == null
                    || detail.getDetailId() == null
                    || detail.getDayNumber() == null
                    || detail.getTravelOrder() == null) {

                bad("expectedDetails 형식이 잘못되었습니다.");
            }

            String previous = expected.put(
                    detail.getDetailId(),
                    detail.getDayNumber() + ":" + detail.getTravelOrder()
            );

            if (previous != null) {
                bad("expectedDetails에 중복된 일정이 있습니다.");
            }
        }

        if (!actual.equals(expected)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "일정이 변경되었습니다. 최신 일정을 다시 조회한 뒤 AI 제안을 받아주세요."
            );
        }

        // =================================================
        // 날짜별 일정 그룹
        // =================================================

        Map<Integer, List<TravelDetail>> byDay =
                new HashMap<>();

        for (TravelDetail detail : all) {

            if (detail.getDayNumber() == null) {
                bad("일차가 지정되지 않은 일정이 있습니다.");
            }

            byDay.computeIfAbsent(
                    detail.getDayNumber(),
                    key -> new ArrayList<>()
            ).add(detail);
        }

        for (List<TravelDetail> details : byDay.values()) {

            details.sort(
                    Comparator.comparing(
                            TravelDetail::getTravelOrder,
                            Comparator.nullsLast(Integer::compareTo)
                    ).thenComparing(TravelDetail::getDetailId)
            );
        }

        // 동선 최적화: 전체 일정의 최종 (일차, 순서)를 MOVE로 전달한 경우
        // 일반적인 단일 MOVE와 구분하여 순서에 영향받지 않고 원자적으로 반영합니다.
        boolean allMoves = request.getProposedChanges().stream().allMatch(
                change -> change != null && "MOVE".equalsIgnoreCase(change.getAction())
        );
        if (allMoves && request.getProposedChanges().size() == all.size()) {
            Map<Long, TravelDetail> byId = new HashMap<>();
            for (TravelDetail detail : all) {
                byId.put(detail.getDetailId(), detail);
            }
            Map<Integer, Map<Integer, TravelDetail>> finalSlots = new HashMap<>();
            Set<Long> visited = new HashSet<>();
            for (PlannerChatDto.ProposedChange change : request.getProposedChanges()) {
                if (change.getDetailId() == null || !visited.add(change.getDetailId())
                        || !byId.containsKey(change.getDetailId())) {
                    bad("일괄 동선 최적화에 중복되거나 없는 일정 ID가 있습니다.");
                }
                if (change.getDayNumber() == null || change.getTravelOrder() == null
                        || change.getTravelOrder() < 1) {
                    bad("일괄 동선 최적화의 날짜 또는 순서가 잘못되었습니다.");
                }
                checkDay(change.getDayNumber(), planner);
                TravelDetail detail = byId.get(change.getDetailId());
                // 시간 지정 일정과 숙소는 원래 날짜를 유지합니다.
                if ((detail.getTime() != null && !detail.getTime().isBlank())
                        && !Objects.equals(detail.getDayNumber(), change.getDayNumber())) {
                    bad("방문 시간이 지정된 일정은 다른 날짜로 이동할 수 없습니다.");
                }
                Map<Integer, TravelDetail> slots = finalSlots.computeIfAbsent(
                        change.getDayNumber(), ignored -> new HashMap<>()
                );
                if (slots.putIfAbsent(change.getTravelOrder(), detail) != null) {
                    bad("일괄 동선 최적화에 중복된 방문 순서가 있습니다.");
                }
            }
            for (Map.Entry<Integer, Map<Integer, TravelDetail>> entry : finalSlots.entrySet()) {
                int count = entry.getValue().size();
                for (int order = 1; order <= count; order++) {
                    if (!entry.getValue().containsKey(order)) {
                        bad("일괄 동선 최적화의 방문 순서가 연속적이지 않습니다.");
                    }
                }
            }
            for (Map.Entry<Integer, Map<Integer, TravelDetail>> entry : finalSlots.entrySet()) {
                int day = entry.getKey();
                for (int order = 1; order <= entry.getValue().size(); order++) {
                    entry.getValue().get(order).update(day, order, null);
                }
            }
            travelDetailRepository.flush();
            PlannerChatDto.ApplyResponse response = new PlannerChatDto.ApplyResponse();
            response.setMessage("동선 최적화가 적용되었습니다.");
            response.setAppliedCount(request.getProposedChanges().size());
            List<PlannerChatDto.ExpectedDetail> updated = new ArrayList<>();
            for (TravelDetail detail : travelDetailRepository
                    .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(plannerId)) {
                PlannerChatDto.ExpectedDetail item = new PlannerChatDto.ExpectedDetail();
                item.setDetailId(detail.getDetailId());
                item.setDayNumber(detail.getDayNumber());
                item.setTravelOrder(detail.getTravelOrder());
                updated.add(item);
            }
            response.setDetails(updated);
            return response;
        }

        // REORDER는 여러 건을 한 번에 적용해야 최종 순서가 정확합니다.
        // MOVE/ADD/REMOVE 등과 혼합하면 적용 순서가 모호해지므로 거부합니다.
        boolean hasReorder = request.getProposedChanges().stream()
                .anyMatch(change -> change != null
                        && "REORDER".equalsIgnoreCase(change.getAction()));

        if (hasReorder && request.getProposedChanges().stream()
                .anyMatch(change -> change == null || change.getAction() == null
                        || !"REORDER".equalsIgnoreCase(change.getAction()))) {
            bad("REORDER는 다른 변경 작업과 함께 적용할 수 없습니다. 변경안을 나누어 요청해 주세요.");
        }

        // 날짜별 (detailId -> 최종 travelOrder) 변경안
        Map<Integer, Map<Long, Integer>> reorderByDay = new HashMap<>();

        Set<Long> changedIds = new HashSet<>();

        List<TravelDetail> removed = new ArrayList<>();
        List<TravelDetail> added = new ArrayList<>();

        // =================================================
        // AI 변경안 적용
        // =================================================

        for (PlannerChatDto.ProposedChange change :
                request.getProposedChanges()) {

            if (change == null || change.getAction() == null) {
                bad("변경 작업(action)이 필요합니다.");
            }

            String action = change.getAction()
                    .trim()
                    .toUpperCase(Locale.ROOT);

            if (!Set.of(
                    "ADD",
                    "REMOVE",
                    "MOVE",
                    "REORDER",
                    "UPDATE_DURATION",
                    "UPDATE_TIME"
            ).contains(action)) {

                bad("지원하지 않는 변경 작업입니다: " + action);
            }

            if (!"ADD".equals(action)) {

                if (change.getDetailId() == null
                        || !changedIds.add(change.getDetailId())) {

                    bad("변경 대상 ID가 없거나 중복되었습니다.");
                }
            }

            TravelDetail target = null;

            if (!"ADD".equals(action)) {

                for (TravelDetail detail : all) {

                    if (detail.getDetailId()
                            .equals(change.getDetailId())) {

                        target = detail;
                        break;
                    }
                }

                if (target == null) {
                    bad("이 플래너에 없는 일정입니다: "
                            + change.getDetailId());
                }
            }

            switch (action) {

                // =========================================
                // 일정 이동 및 순서 변경
                // =========================================

                case "MOVE" -> {

                    int day = change.getDayNumber() == null
                            ? target.getDayNumber()
                            : change.getDayNumber();

                    checkDay(day, planner);

                    if (change.getTravelOrder() == null
                            || change.getTravelOrder() < 1) {
                        bad("이동 순서가 올바르지 않습니다.");
                    }

                    List<TravelDetail> source = byDay.get(target.getDayNumber());
                    source.remove(target);

                    List<TravelDetail> destination =
                            byDay.computeIfAbsent(day, key -> new ArrayList<>());

                    int index = Math.min(
                            change.getTravelOrder() - 1,
                            destination.size()
                    );
                    destination.add(index, target);
                }

                // REORDER는 이 루프에서 리스트를 변경하지 않고 모아둡니다.
                case "REORDER" -> {
                    int day = change.getDayNumber() == null
                            ? target.getDayNumber()
                            : change.getDayNumber();

                    checkDay(day, planner);
                    if (!Objects.equals(day, target.getDayNumber())) {
                        bad("REORDER는 같은 날짜 안에서만 가능합니다. 날짜 이동은 MOVE를 사용해 주세요.");
                    }
                    if (change.getTravelOrder() == null
                            || change.getTravelOrder() < 1) {
                        bad("변경할 방문 순서가 올바르지 않습니다.");
                    }

                    reorderByDay.computeIfAbsent(day, key -> new HashMap<>())
                            .put(target.getDetailId(), change.getTravelOrder());
                }

                // =========================================
                // 일정 삭제
                // =========================================

                case "REMOVE" -> {

                    byDay.get(target.getDayNumber())
                            .remove(target);

                    removed.add(target);
                }

                // =========================================
                // 체류시간 변경
                // =========================================

                case "UPDATE_DURATION" -> {

                    if (change.getDuration() == null
                            || change.getDuration().isBlank()
                            || change.getDuration().length() > 50) {

                        bad("체류시간 값이 올바르지 않습니다.");
                    }

                    target.updateCustom(
                            null,
                            null,
                            null,
                            null,
                            null,
                            null,
                            change.getDuration(),
                            null,
                            null,
                            null,
                            null
                    );
                }

                // =========================================
                // 방문시간 변경
                // =========================================

                case "UPDATE_TIME" -> {

                    if (change.getTime() == null
                            || change.getTime().isBlank()
                            || change.getTime().length() > 20) {

                        bad("방문시간 값이 올바르지 않습니다.");
                    }

                    target.updateCustom(
                            null,
                            null,
                            null,
                            null,
                            null,
                            null,
                            null,
                            null,
                            null,
                            change.getTime(),
                            null
                    );
                }

                // =========================================
                // 자유 입력 일정 추가
                // =========================================

                case "ADD" -> {

                    if (change.getPlaceId() != null
                            || change.getPlaceType() != null) {

                        bad("AI 신규 장소는 자유 입력 장소로만 추가할 수 있습니다.");
                    }

                    if (change.getCustomTitle() == null
                            || change.getCustomTitle().isBlank()
                            || change.getCustomTitle().length() > 255) {

                        bad("추가할 장소의 이름이 필요합니다.");
                    }

                    if (change.getDuration() != null
                            && change.getDuration().length() > 50) {

                        bad("체류시간이 너무 깁니다.");
                    }

                    if (change.getTime() != null
                            && change.getTime().length() > 20) {

                        bad("방문시간이 너무 깁니다.");
                    }

                    if (change.getDayNumber() == null) {
                        bad("추가할 여행 일차가 필요합니다.");
                    }

                    checkDay(change.getDayNumber(), planner);

                    if (change.getTravelOrder() != null
                            && change.getTravelOrder() < 1) {

                        bad("추가 순서가 올바르지 않습니다.");
                    }

                    TravelDetail created =
                            TravelDetail.builder()
                                    .planner(planner)
                                    .customTitle(
                                            change.getCustomTitle().trim()
                                    )
                                    .duration(change.getDuration())
                                    .time(change.getTime())
                                    .currency("₩")
                                    .dayNumber(change.getDayNumber())
                                    .travelOrder(1)
                                    .build();

                    List<TravelDetail> destination =
                            byDay.computeIfAbsent(
                                    change.getDayNumber(),
                                    key -> new ArrayList<>()
                            );

                    int index = change.getTravelOrder() == null
                            ? destination.size()
                            : Math.min(
                            change.getTravelOrder() - 1,
                            destination.size()
                    );

                    destination.add(index, created);
                    added.add(created);
                }
            }
        }

        // =================================================
        // 날짜별 REORDER 일괄 적용
        // 변경안의 나열 순서에 영향을 받지 않습니다.
        // =================================================
        for (Map.Entry<Integer, Map<Long, Integer>> entry : reorderByDay.entrySet()) {
            int day = entry.getKey();
            List<TravelDetail> original = byDay.get(day);
            Map<Long, Integer> desiredOrders = entry.getValue();
            int size = original.size();

            // 변경 대상이 아닌 일정은 원래 위치에 고정합니다.
            List<TravelDetail> reordered = new ArrayList<>(
                    Collections.nCopies(size, (TravelDetail) null)
            );

            for (int i = 0; i < size; i++) {
                TravelDetail detail = original.get(i);
                if (!desiredOrders.containsKey(detail.getDetailId())) {
                    reordered.set(i, detail);
                }
            }

            // 변경 대상은 요청한 최종 위치에 정확히 배치합니다.
            for (TravelDetail detail : original) {
                Integer order = desiredOrders.get(detail.getDetailId());
                if (order == null) {
                    continue;
                }
                if (order > size) {
                    bad(day + "일차의 방문 순서가 일정 개수를 초과합니다.");
                }
                int index = order - 1;
                if (reordered.get(index) != null) {
                    bad(day + "일차의 방문 순서가 중복되거나 변경하지 않는 일정과 충돌합니다.");
                }
                reordered.set(index, detail);
            }

            if (reordered.stream().anyMatch(Objects::isNull)) {
                bad(day + "일차의 변경안에 누락된 방문 순서가 있습니다.");
            }
            byDay.put(day, reordered);
        }

        // =================================================
        // 모든 일정의 방문 순서를 1부터 재정렬
        // =================================================

        for (Map.Entry<Integer, List<TravelDetail>> entry :
                byDay.entrySet()) {

            checkDay(entry.getKey(), planner);

            List<TravelDetail> details = entry.getValue();

            for (int i = 0; i < details.size(); i++) {

                details.get(i).update(
                        entry.getKey(),
                        i + 1,
                        null
                );
            }
        }

        // =================================================
        // DB 반영
        // =================================================

        travelDetailRepository.deleteAll(removed);
        travelDetailRepository.saveAll(added);
        travelDetailRepository.flush();

        // =================================================
        // 결과 반환
        // =================================================

        PlannerChatDto.ApplyResponse response =
                new PlannerChatDto.ApplyResponse();

        response.setMessage("일정 변경이 적용되었습니다.");

        response.setAppliedCount(
                request.getProposedChanges().size()
        );

        List<PlannerChatDto.ExpectedDetail> updated =
                new ArrayList<>();

        List<TravelDetail> savedDetails =
                travelDetailRepository
                        .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                                plannerId
                        );

        for (TravelDetail detail : savedDetails) {

            PlannerChatDto.ExpectedDetail item =
                    new PlannerChatDto.ExpectedDetail();

            item.setDetailId(detail.getDetailId());
            item.setDayNumber(detail.getDayNumber());
            item.setTravelOrder(detail.getTravelOrder());

            updated.add(item);
        }

        response.setDetails(updated);

        return response;
    }

    // =====================================================
    // 플래너 멤버 권한 확인
    // =====================================================

    private void validateMembership(
            Long plannerId,
            String email
    ) {

        boolean member = plannerMemberRepository
                .findByUser_Email(email)
                .stream()
                .map(PlannerMember::getPlanner)
                .anyMatch(planner ->
                        planner != null
                                && plannerId.equals(
                                planner.getPlannerId()
                        )
                );

        if (!member) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "플래너 접근 또는 수정 권한이 없습니다."
            );
        }
    }

    // =====================================================
    // 여행 일차 검증
    // =====================================================

    private void checkDay(
            int day,
            Planner planner
    ) {

        if (day < 1) {
            bad("여행 일차는 1 이상이어야 합니다.");
        }

        if (planner.getStartDate() != null
                && planner.getEndDate() != null) {

            long days = ChronoUnit.DAYS.between(
                    planner.getStartDate(),
                    planner.getEndDate()
            ) + 1;

            if (day > days) {
                bad("여행 기간을 벗어난 일차입니다.");
            }
        }
    }

    // =====================================================
    // 잘못된 요청 처리
    // =====================================================

    private void bad(String message) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                message
        );
    }
}