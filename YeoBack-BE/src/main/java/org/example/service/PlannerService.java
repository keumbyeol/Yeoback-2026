package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerDto;
import org.example.dto.PlannerEventDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlannerService {

    private final PlannerRepository plannerRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final TravelGroupRepository travelGroupRepository;
    private final UserRepository userRepository;
    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;
    private final PlannerExpenseRepository plannerExpenseRepository;
    private final SimpMessagingTemplate messagingTemplate;

    private void broadcast(Long plannerId, String type, Object payload) {
        messagingTemplate.convertAndSend(
                "/sub/planners/" + plannerId,
                new PlannerEventDto(type, payload)
        );
    }

    @Transactional
    public PlannerDto.PlannerResponse createPlanner(String email, PlannerDto.CreateRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Planner planner = Planner.builder()
                .owner(user)
                .title(request.getTitle())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .shared(request.isShared())
                .totalBudget(request.getTotalBudget())
                .inviteCode(Planner.generateInviteCode())
                .build();

        plannerRepository.save(planner);

        TravelGroup group = TravelGroup.builder()
                .planner(planner)
                .user(user)
                .role("Owner")
                .build();
        travelGroupRepository.save(group);

        return toPlannerResponse(planner);
    }

    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getMyPlanners(String email) {
        return plannerRepository.findByOwner_Email(email).stream()
                .map(this::toPlannerResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getJoinedPlanners(String email) {
        return travelGroupRepository.findByUser_Email(email).stream()
                .map(group -> toPlannerResponse(group.getPlanner()))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getSharedPlanners() {
        return plannerRepository.findBySharedTrue().stream()
                .map(this::toPlannerResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public PlannerDto.PlannerResponse copyPlannerAsTemplate(String email, Long sourcePlannerId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Planner sourcePlanner = plannerRepository.findById(sourcePlannerId)
                .orElseThrow(() -> new RuntimeException("원본 플래너를 찾을 수 없습니다."));

        if (!sourcePlanner.isShared()) {
            throw new RuntimeException("공유되지 않은 플래너는 템플릿으로 사용할 수 없습니다.");
        }

        Planner newPlanner = Planner.builder()
                .owner(user)
                .title("[복사됨] " + sourcePlanner.getTitle())
                .startDate(sourcePlanner.getStartDate())
                .endDate(sourcePlanner.getEndDate())
                .shared(false)
                .inviteCode(Planner.generateInviteCode())
                .build();
        plannerRepository.save(newPlanner);

        TravelGroup group = TravelGroup.builder()
                .planner(newPlanner)
                .user(user)
                .role("Owner")
                .build();
        travelGroupRepository.save(group);

        List<TravelDetail> sourceDetails = travelDetailRepository.findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(sourcePlannerId);
        for (TravelDetail sourceDetail : sourceDetails) {
            TravelDetail newDetail = TravelDetail.builder()
                    .planner(newPlanner)
                    .placeType(sourceDetail.getPlaceType())
                    .placeId(sourceDetail.getPlaceId())
                    .customTitle(sourceDetail.getCustomTitle())
                    .customLocation(sourceDetail.getCustomLocation())
                    .customTag(sourceDetail.getCustomTag())
                    .duration(sourceDetail.getDuration())
                    .price(sourceDetail.getPrice())
                    .currency(sourceDetail.getCurrency())
                    .dayNumber(sourceDetail.getDayNumber())
                    .travelOrder(sourceDetail.getTravelOrder())
                    .memo(sourceDetail.getMemo())
                    .build();
            travelDetailRepository.save(newDetail);
        }

        return toPlannerResponse(newPlanner);
    }

    @Transactional(readOnly = true)
    public PlannerDto.PlannerDetailResponse getPlanner(Long plannerId) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        List<PlannerDto.DetailResponse> details = travelDetailRepository
                .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(plannerId)
                .stream()
                .map(this::toDetailResponse)
                .collect(Collectors.toList());

        List<PlannerDto.MemberResponse> members = travelGroupRepository
                .findByPlanner_PlannerId(plannerId).stream()
                .map(group -> new PlannerDto.MemberResponse(
                        group.getMemberId(),
                        group.getUser().getEmail(),
                        group.getUser().getNickname(),
                        group.getRole()
                ))
                .collect(Collectors.toList());

        List<PlannerDto.ExpenseResponse> expenses = plannerExpenseRepository
                .findByPlanner_PlannerIdOrderByItemOrderAsc(plannerId)
                .stream()
                .map(this::toExpenseResponse)
                .collect(Collectors.toList());

        return new PlannerDto.PlannerDetailResponse(
                planner.getPlannerId(),
                planner.getTitle(),
                planner.getStartDate(),
                planner.getEndDate(),
                planner.isShared(),
                planner.getInviteCode(),
                planner.getOwner().getNickname(),
                planner.getTotalBudget(),
                details,
                members,
                expenses
        );
    }

    @Transactional
    public PlannerDto.PlannerResponse updatePlanner(Long plannerId, String email, PlannerDto.UpdateRequest request) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        if (!planner.getOwner().getEmail().equals(email)) {
            throw new RuntimeException("수정 권한이 없습니다.");
        }

        planner.update(request.getTitle(), request.getStartDate(), request.getEndDate(), request.isShared(), request.getTotalBudget());
        PlannerDto.PlannerResponse response = toPlannerResponse(planner);

        broadcast(plannerId, "PLANNER_UPDATED", response);
        return response;
    }

    @Transactional
    public void deletePlanner(Long plannerId, String email) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        if (!planner.getOwner().getEmail().equals(email)) {
            throw new RuntimeException("삭제 권한이 없습니다.");
        }

        plannerRepository.delete(planner);
        broadcast(plannerId, "PLANNER_DELETED", plannerId);
    }

    @Transactional
    public PlannerDto.PlannerResponse joinPlanner(String email, PlannerDto.JoinRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Planner planner = plannerRepository.findByInviteCode(request.getInviteCode())
                .orElseThrow(() -> new RuntimeException("존재하지 않는 초대 코드입니다."));

        if (travelGroupRepository.existsByPlanner_PlannerIdAndUser_Email(planner.getPlannerId(), email)) {
            throw new RuntimeException("이미 참여 중인 플래너입니다.");
        }

        TravelGroup group = TravelGroup.builder()
                .planner(planner)
                .user(user)
                .role("Member")
                .build();
        travelGroupRepository.save(group);

        PlannerDto.MemberResponse memberResponse = new PlannerDto.MemberResponse(
                group.getMemberId(), user.getEmail(), user.getNickname(), group.getRole()
        );
        broadcast(planner.getPlannerId(), "MEMBER_JOINED", memberResponse);

        return toPlannerResponse(planner);
    }

    @Transactional
    public void removeMember(Long plannerId, String ownerEmail, String targetEmail) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        if (!planner.getOwner().getEmail().equals(ownerEmail)) {
            throw new RuntimeException("추방 권한이 없습니다.");
        }

        if (ownerEmail.equals(targetEmail)) {
            throw new RuntimeException("방장은 추방할 수 없습니다.");
        }

        if (!travelGroupRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, targetEmail)) {
            throw new RuntimeException("해당 일행을 찾을 수 없습니다.");
        }

        travelGroupRepository.deleteByPlanner_PlannerIdAndUser_Email(plannerId, targetEmail);
        broadcast(plannerId, "MEMBER_REMOVED", targetEmail);
    }

    @Transactional
    public void leavePlanner(Long plannerId, String email) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        if (planner.getOwner().getEmail().equals(email)) {
            throw new RuntimeException("방장은 플래너를 나갈 수 없습니다. 플래너를 삭제해주세요.");
        }

        if (!travelGroupRepository.existsByPlanner_PlannerIdAndUser_Email(plannerId, email)) {
            throw new RuntimeException("참여 중인 플래너가 아닙니다.");
        }

        travelGroupRepository.deleteByPlanner_PlannerIdAndUser_Email(plannerId, email);
        broadcast(plannerId, "MEMBER_LEFT", email);
    }

    @Transactional
    public PlannerDto.DetailResponse addDetail(Long plannerId, PlannerDto.AddDetailRequest request) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        // placeId가 없으면 실제 DB 장소가 아니라 사용자가 직접 입력한 자유입력 항목
        boolean isCustom = request.getPlaceId() == null;
        if (!isCustom) {
            // 넘어온 타입에 해당하는 테이블에 실제로 존재하는지 확인
            validatePlaceExists(request.getPlaceType(), request.getPlaceId());
        } else if (request.getCustomTitle() == null || request.getCustomTitle().isBlank()) {
            throw new RuntimeException("장소를 선택하거나 제목을 입력해주세요.");
        }

        TravelDetail detail = TravelDetail.builder()
                .planner(planner)
                .placeType(isCustom ? null : request.getPlaceType())
                .placeId(isCustom ? null : request.getPlaceId())
                .customTitle(isCustom ? request.getCustomTitle() : null)
                .customLocation(isCustom ? request.getCustomLocation() : null)
                .customTag(isCustom ? request.getCustomTag() : null)
                .duration(request.getDuration())
                .price(request.getPrice())
                .currency(request.getCurrency())
                .dayNumber(request.getDayNumber())
                .travelOrder(request.getTravelOrder())
                .memo(request.getMemo())
                .build();

        travelDetailRepository.save(detail);
        PlannerDto.DetailResponse response = toDetailResponse(detail);

        // 일정 추가하면 가계부(데이터 화면)에도 같은 항목이 바로 보이도록 연동된 지출 행을 하나 만들어둠
        // (금액은 아직 모르니 비워둠 — 가계부 화면에서 직접 채워 넣으면 됨). 날짜는 여행 시작일 +
        // (dayNumber-1)일로 계산 — 몇일차인지만 있고 실제 달력 날짜는 없는 일정 데이터를 보완해줌
        PlannerExpense linkedExpense = PlannerExpense.builder()
                .planner(planner)
                .date(dateForDayNumber(planner.getStartDate(), detail.getDayNumber()))
                .place(response.getPlaceName())
                .category(expenseCategoryFor(detail.getPlaceType()))
                .memo(detail.getMemo())
                .detailId(detail.getDetailId())
                .build();
        plannerExpenseRepository.save(linkedExpense);
        broadcast(plannerId, "EXPENSE_ADDED", toExpenseResponse(linkedExpense));

        broadcast(plannerId, "DETAIL_ADDED", response);
        return response;
    }

    @Transactional
    public PlannerDto.DetailResponse updateDetail(Long detailId, PlannerDto.UpdateDetailRequest request) {
        TravelDetail detail = travelDetailRepository.findById(detailId)
                .orElseThrow(() -> new RuntimeException("일정을 찾을 수 없습니다."));

        detail.updateCustom(
                request.getDayNumber(), request.getTravelOrder(), request.getMemo(),
                request.getCustomTitle(), request.getCustomLocation(), request.getCustomTag(),
                request.getDuration(), request.getPrice(), request.getCurrency()
        );
        PlannerDto.DetailResponse response = toDetailResponse(detail);

        broadcast(detail.getPlanner().getPlannerId(), "DETAIL_UPDATED", response);
        return response;
    }

    @Transactional
    public void deleteDetail(Long detailId) {
        TravelDetail detail = travelDetailRepository.findById(detailId)
                .orElseThrow(() -> new RuntimeException("일정을 찾을 수 없습니다."));

        Long plannerId = detail.getPlanner().getPlannerId();
        travelDetailRepository.delete(detail);

        // 이 일정 추가할 때 같이 만들어둔 가계부 항목도 같이 지워서 둘이 계속 맞물려 있게 함
        plannerExpenseRepository.findByDetailId(detailId).ifPresent(expense -> {
            Long expenseId = expense.getExpenseId();
            plannerExpenseRepository.delete(expense);
            broadcast(plannerId, "EXPENSE_DELETED", expenseId);
        });

        broadcast(plannerId, "DETAIL_DELETED", detailId);
    }

    // 여행 시작일 + (dayNumber-1)일 = 그 일차의 실제 날짜. 시작일이나 dayNumber가 없으면 null
    private String dateForDayNumber(LocalDate startDate, Integer dayNumber) {
        if (startDate == null || dayNumber == null) return null;
        LocalDate date = startDate.plusDays(dayNumber - 1);
        return date.format(DateTimeFormatter.ofPattern("yyyy.MM.dd"));
    }

    // 일정의 장소 타입을 가계부 카테고리로 대략 매핑 — 자유 입력(타입 없음)이면 "기타"
    private String expenseCategoryFor(String placeType) {
        if (placeType == null) return "기타";
        return switch (placeType) {
            case "RESTAURANT" -> "식비";
            case "ACCOMMODATION" -> "숙소";
            case "PLACE" -> "관광";
            default -> "기타";
        };
    }

    private void validatePlaceExists(String placeType, Long placeId) {
        boolean exists = switch (placeType) {
            case "PLACE" -> placeRepository.existsById(placeId);
            case "RESTAURANT" -> restaurantRepository.existsById(placeId);
            case "ACCOMMODATION" -> accommodationRepository.existsById(placeId);
            default -> throw new RuntimeException("알 수 없는 장소 타입입니다: " + placeType);
        };
        if (!exists) {
            throw new RuntimeException("장소를 찾을 수 없습니다.");
        }
    }

    private PlannerDto.PlannerResponse toPlannerResponse(Planner planner) {
        return new PlannerDto.PlannerResponse(
                planner.getPlannerId(),
                planner.getTitle(),
                planner.getStartDate(),
                planner.getEndDate(),
                planner.isShared(),
                planner.getInviteCode(),
                planner.getOwner().getNickname(),
                planner.getTotalBudget()
        );
    }

    private PlannerDto.ExpenseResponse toExpenseResponse(PlannerExpense expense) {
        return new PlannerDto.ExpenseResponse(
                expense.getExpenseId(),
                expense.getDate(),
                expense.getTime(),
                expense.getPlace(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getMemo(),
                expense.getItemOrder()
        );
    }

    @Transactional
    public PlannerDto.ExpenseResponse addExpense(Long plannerId, PlannerDto.AddExpenseRequest request) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        PlannerExpense expense = PlannerExpense.builder()
                .planner(planner)
                .date(request.getDate())
                .time(request.getTime())
                .place(request.getPlace())
                .amount(request.getAmount())
                .category(request.getCategory())
                .memo(request.getMemo())
                .itemOrder(request.getItemOrder())
                .build();

        plannerExpenseRepository.save(expense);
        PlannerDto.ExpenseResponse response = toExpenseResponse(expense);

        broadcast(plannerId, "EXPENSE_ADDED", response);
        return response;
    }

    @Transactional
    public PlannerDto.ExpenseResponse updateExpense(Long expenseId, PlannerDto.UpdateExpenseRequest request) {
        PlannerExpense expense = plannerExpenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("지출 항목을 찾을 수 없습니다."));

        expense.update(request.getDate(), request.getTime(), request.getPlace(), request.getAmount(), request.getCategory(), request.getMemo(), request.getItemOrder());

        Long plannerId = expense.getPlanner().getPlannerId();

        if (expense.getDetailId() == null && expense.getPlace() != null && !expense.getPlace().isBlank()) {
            // 데이터 화면에서 직접 만든 항목에 장소 이름을 처음 채운 경우 — 타임라인에도 일정을
            // 하나 만들어서 반대 방향(데이터 -> 타임라인)으로도 연동되게 함
            Planner planner = expense.getPlanner();
            int dayNumber = 1;
            long sameDayCount = travelDetailRepository.findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(plannerId)
                    .stream()
                    .filter(d -> dayNumber == (d.getDayNumber() == null ? 1 : d.getDayNumber()))
                    .count();

            TravelDetail detail = TravelDetail.builder()
                    .planner(planner)
                    .customTitle(expense.getPlace())
                    .memo(expense.getMemo())
                    .dayNumber(dayNumber)
                    .travelOrder((int) sameDayCount + 1)
                    .build();
            travelDetailRepository.save(detail);
            expense.linkDetail(detail.getDetailId());

            broadcast(plannerId, "DETAIL_ADDED", toDetailResponse(detail));
        } else if (expense.getDetailId() != null) {
            // 이미 연동된 일정이 있으면 장소/메모 수정 내용을 그쪽에도 그대로 반영
            travelDetailRepository.findById(expense.getDetailId()).ifPresent(detail -> {
                if (detail.getPlaceId() == null) { // 실제 DB 장소가 아니라 자유입력 항목일 때만 이름 갱신
                    detail.updateCustom(
                            detail.getDayNumber(), detail.getTravelOrder(), expense.getMemo(),
                            expense.getPlace(), detail.getCustomLocation(), detail.getCustomTag(),
                            detail.getDuration(), detail.getPrice(), detail.getCurrency()
                    );
                } else {
                    detail.update(detail.getDayNumber(), detail.getTravelOrder(), expense.getMemo());
                }
                broadcast(plannerId, "DETAIL_UPDATED", toDetailResponse(detail));
            });
        }

        PlannerDto.ExpenseResponse response = toExpenseResponse(expense);
        broadcast(plannerId, "EXPENSE_UPDATED", response);
        return response;
    }

    @Transactional
    public void deleteExpense(Long expenseId) {
        PlannerExpense expense = plannerExpenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("지출 항목을 찾을 수 없습니다."));

        Long plannerId = expense.getPlanner().getPlannerId();
        Long linkedDetailId = expense.getDetailId();
        plannerExpenseRepository.delete(expense);

        // 연동된 일정도 같이 지워서 타임라인 쪽에 빈 껍데기가 안 남게 함
        if (linkedDetailId != null) {
            travelDetailRepository.findById(linkedDetailId).ifPresent(detail -> {
                travelDetailRepository.delete(detail);
                broadcast(plannerId, "DETAIL_DELETED", linkedDetailId);
            });
        }

        broadcast(plannerId, "EXPENSE_DELETED", expenseId);
    }

    // placeType에 따라 알맞은 테이블에서 이름/주소/좌표를 가져와서 채움.
    // placeId가 null이면 자유입력 항목이라 customTitle/customLocation을 그대로 씀.
    private PlannerDto.DetailResponse toDetailResponse(TravelDetail detail) {
        String name = null;
        String address = null;
        Double lat = null;
        Double lng = null;
        String imageUrl = null;

        if (detail.getPlaceId() == null) {
            name = detail.getCustomTitle();
            address = detail.getCustomLocation();
        } else {
            switch (detail.getPlaceType()) {
                case "PLACE" -> {
                    Place p = placeRepository.findById(detail.getPlaceId()).orElse(null);
                    if (p != null) {
                        name = p.getPlaceName();
                        address = p.getAddress();
                        lat = p.getLatitude();
                        lng = p.getLongitude();
                        imageUrl = p.getPlaceImageUrl();
                    }
                }
                case "RESTAURANT" -> {
                    Restaurant r = restaurantRepository.findById(detail.getPlaceId()).orElse(null);
                    if (r != null) {
                        name = r.getResName();
                        address = r.getAddress();
                        lat = r.getLatitude();
                        lng = r.getLongitude();
                        imageUrl = r.getPlaceImageUrl();
                    }
                }
                case "ACCOMMODATION" -> {
                    Accommodation a = accommodationRepository.findById(detail.getPlaceId()).orElse(null);
                    if (a != null) {
                        name = a.getAccName();
                        address = a.getAddress();
                        lat = a.getLatitude();
                        lng = a.getLongitude();
                        imageUrl = a.getPlaceImageUrl();
                    }
                }
            }
        }

        return new PlannerDto.DetailResponse(
                detail.getDetailId(),
                detail.getPlaceType(),
                detail.getPlaceId(),
                name,
                address,
                lat,
                lng,
                imageUrl,
                detail.getCustomTag(),
                detail.getDuration(),
                detail.getPrice(),
                detail.getCurrency(),
                detail.getDayNumber(),
                detail.getTravelOrder(),
                detail.getMemo()
        );
    }
}