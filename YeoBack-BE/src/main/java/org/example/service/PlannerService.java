package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlannerService {

    private final PlannerRepository plannerRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final UserRepository userRepository;
    private final PlaceRepository placeRepository;
    private final RestaurantRepository restaurantRepository;
    private final AccommodationRepository accommodationRepository;
    private final PlannerExpenseRepository plannerExpenseRepository;

    // 플래너 멤버 관리
    private final PlannerMemberRepository plannerMemberRepository;

    // 실시간 공동 편집 변경 알림
    private final PlannerRealtimeService plannerRealtimeService;

    private final PlannerRegionService plannerRegionService;
    private final PlannerActivityLogService plannerActivityLogService;

    // 플래너별 채팅방 자동 생성 및 삭제
    private final ChatRoomService chatRoomService;


    // 여행 테마는 기본 추천 목록 외에도 사용자가 직접 입력할 수 있습니다.
    // 따라서 허용 값 목록(Enum/Set)으로 제한하지 않고 길이와 개수만 검증합니다.
    private static final int MAX_THEME_COUNT = 10;
    private static final int MAX_THEME_LENGTH = 30;

    private static final Set<String> ALLOWED_COMPANIONS = Set.of(
            "혼자", "친구", "가족", "연인", "동료", "기타"
    );

    private List<String> validateThemes(List<String> themes) {
        if (themes == null) return null;

        List<String> normalized = themes.stream()
                .filter(java.util.Objects::nonNull)
                .map(String::trim)
                .filter(theme -> !theme.isBlank())
                .distinct()
                .toList();

        if (normalized.size() > MAX_THEME_COUNT) {
            throw new IllegalArgumentException("여행 테마는 최대 10개까지 등록할 수 있습니다.");
        }
        if (normalized.stream().anyMatch(theme -> theme.length() > MAX_THEME_LENGTH)) {
            throw new IllegalArgumentException("여행 테마는 각 30자 이내로 입력해주세요.");
        }
        return normalized;
    }

    private String validateCompanionType(String companionType) {
        if (companionType == null) return null;
        String normalized = companionType.trim();
        if (normalized.isEmpty()) return null;
        if (!ALLOWED_COMPANIONS.contains(normalized)) {
            throw new IllegalArgumentException("지원하지 않는 동행 유형입니다.");
        }
        return normalized;
    }

    // -------------------------------------------------------------------------
    // Planner
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.PlannerResponse createPlanner(
            String email,
            PlannerDto.CreateRequest request
    ) {
        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "사용자를 찾을 수 없습니다."
                                        )
                        );


        Planner planner =
                Planner.builder()
                        .owner(user)
                        .title(
                                request.getTitle()
                        )
                        .startDate(
                                request.getStartDate()
                        )
                        .endDate(
                                request.getEndDate()
                        )
                        .shared(
                                request.isShared()
                        )
                        .totalBudget(
                                request.getTotalBudget()
                        )

                        // 여행 대표 이미지
                        .coverImageUrl(
                                request.getCoverImageUrl()
                        )

                        .themes(validateThemes(request.getThemes()) == null
                                ? new java.util.ArrayList<>()
                                : new java.util.ArrayList<>(validateThemes(request.getThemes())))
                        .companionType(validateCompanionType(request.getCompanionType()))
                        .noteContent("[]")
                        .inviteCode(
                                Planner.generateInviteCode()
                        )
                        .build();


        if (planner.isShared()) {
            planner.publishShare();
        }

        plannerRepository.save(
                planner
        );


        // ---------------------------------------------------------------------
        // 플래너를 생성한 사용자를 OWNER 멤버로 자동 등록
        // ---------------------------------------------------------------------

        PlannerMember ownerMember =
                PlannerMember.builder()
                        .planner(
                                planner
                        )
                        .user(
                                user
                        )
                        .role(
                                PlannerMemberRole.OWNER
                        )
                        .build();


        plannerMemberRepository.save(
                ownerMember
        );

        // OWNER 멤버 등록 후 플래너 전용 채팅방을 생성합니다.
        chatRoomService.getOrCreatePlannerRoom(email, planner.getPlannerId());


        return toPlannerResponse(
                planner
        );
    }


    // 초대 코드로 기존 플래너에 참여 (새 플래너를 생성하지 않음)
    @Transactional
    public PlannerDto.PlannerResponse joinPlannerByCode(String email, String inviteCode) {
        if (inviteCode == null || inviteCode.isBlank()) {
            throw new IllegalArgumentException("초대 코드를 입력해주세요.");
        }

        String normalizedCode = inviteCode.trim().toUpperCase(java.util.Locale.ROOT);
        Planner planner = plannerRepository.findByInviteCode(normalizedCode)
                .orElseThrow(() -> new IllegalArgumentException("유효하지 않은 초대 코드입니다."));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        if (planner.getOwner().getUserId().equals(user.getUserId())) {
            throw new IllegalArgumentException("본인이 만든 플래너에는 다시 참여할 수 없습니다.");
        }

        if (plannerMemberRepository.existsByPlanner_PlannerIdAndUser_Email(
                planner.getPlannerId(), user.getEmail())) {
            throw new IllegalArgumentException("이미 참여 중인 플래너입니다.");
        }

        PlannerMember member = PlannerMember.builder()
                .planner(planner)
                .user(user)
                .role(PlannerMemberRole.MEMBER)
                .build();
        plannerMemberRepository.saveAndFlush(member);

        return toPlannerResponse(planner);
    }

    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getMyPlanners(
            String email
    ) {
        return plannerMemberRepository
                .findByUser_Email(email)
                .stream()
                .map(
                        PlannerMember::getPlanner
                )
                .map(
                        this::toPlannerResponse
                )
                .collect(
                        Collectors.toList()
                );
    }


    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getSharedPlanners() {
        return plannerRepository
                .findBySharedTrue()
                .stream()
                .map(
                        this::toSharedPlannerResponse
                )
                .collect(
                        Collectors.toList()
                );
    }


    @Transactional
    public PlannerDto.PlannerResponse copyPlannerAsTemplate(
            String email,
            Long sourcePlannerId
    ) {
        User user =
                userRepository
                        .findByEmail(email)
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "사용자를 찾을 수 없습니다."
                                        )
                        );


        Planner sourcePlanner =
                plannerRepository
                        .findById(
                                sourcePlannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "원본 플래너를 찾을 수 없습니다."
                                        )
                        );


        if (
                !sourcePlanner.isShared()
        ) {
            throw new RuntimeException(
                    "공유되지 않은 플래너는 템플릿으로 사용할 수 없습니다."
            );
        }


        Planner newPlanner =
                Planner.builder()
                        .owner(user)

                        .title(
                                "[복사됨] "
                                        + sourcePlanner.getTitle()
                        )

                        .startDate(
                                sourcePlanner.getStartDate()
                        )

                        .endDate(
                                sourcePlanner.getEndDate()
                        )

                        .shared(false)

                        .totalBudget(
                                sourcePlanner.getTotalBudget()
                        )

                        // 대표 이미지도 함께 복사
                        .coverImageUrl(
                                sourcePlanner.getCoverImageUrl()
                        )

                        .themes(new java.util.ArrayList<>(sourcePlanner.getThemes()))
                        .companionType(sourcePlanner.getCompanionType())
                        .noteContent(
                                normalizeNoteContent(
                                        sourcePlanner.getNoteContent()
                                )
                        )

                        .inviteCode(
                                Planner.generateInviteCode()
                        )

                        .build();


        plannerRepository.save(
                newPlanner
        );


        // ---------------------------------------------------------------------
        // 복사한 사용자를 새 플래너의 OWNER 멤버로 자동 등록
        // ---------------------------------------------------------------------

        PlannerMember ownerMember =
                PlannerMember.builder()
                        .planner(
                                newPlanner
                        )
                        .user(
                                user
                        )
                        .role(
                                PlannerMemberRole.OWNER
                        )
                        .build();


        plannerMemberRepository.save(
                ownerMember
        );

        // 복사된 플래너도 별도의 채팅방을 가집니다.
        chatRoomService.getOrCreatePlannerRoom(email, newPlanner.getPlannerId());


        List<TravelDetail> sourceDetails =
                travelDetailRepository
                        .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                                sourcePlannerId
                        );


        for (
                TravelDetail sourceDetail
                : sourceDetails
        ) {

            TravelDetail newDetail =
                    TravelDetail.builder()
                            .planner(
                                    newPlanner
                            )

                            .placeType(
                                    sourceDetail.getPlaceType()
                            )

                            .placeId(
                                    sourceDetail.getPlaceId()
                            )

                            .customTitle(
                                    sourceDetail.getCustomTitle()
                            )

                            .customLocation(
                                    sourceDetail.getCustomLocation()
                            )

                            .customTag(
                                    sourceDetail.getCustomTag()
                            )

                            .duration(
                                    sourceDetail.getDuration()
                            )

                            .time(
                                    sourceDetail.getTime()
                            )

                            .price(
                                    sourceDetail.getPrice()
                            )

                            .currency(
                                    sourceDetail.getCurrency()
                            )

                            .dayNumber(
                                    sourceDetail.getDayNumber()
                            )

                            .travelOrder(
                                    sourceDetail.getTravelOrder()
                            )

                            .memo(
                                    sourceDetail.getMemo()
                            )

                            // 사용자 직접 업로드 이미지도 복사
                            .customImageUrl(
                                    sourceDetail.getCustomImageUrl()
                            )

                            .build();


            travelDetailRepository.save(
                    newDetail
            );
        }


        plannerRegionService.refreshRegion(newPlanner);

        return toPlannerResponse(
                newPlanner
        );
    }


    @Transactional(readOnly = true)
    public PlannerDto.PlannerDetailResponse getPlanner(
            Long plannerId
    ) {
        Planner planner =
                plannerRepository
                        .findById(
                                plannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "플래너를 찾을 수 없습니다."
                                        )
                        );


        List<PlannerDto.DetailResponse> details =
                travelDetailRepository
                        .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                                plannerId
                        )
                        .stream()
                        .map(
                                this::toDetailResponse
                        )
                        .collect(
                                Collectors.toList()
                        );


        List<PlannerDto.ExpenseResponse> expenses =
                plannerExpenseRepository
                        .findByPlanner_PlannerIdOrderByItemOrderAsc(
                                plannerId
                        )
                        .stream()
                        .map(
                                this::toExpenseResponse
                        )
                        .collect(
                                Collectors.toList()
                        );


        return new PlannerDto.PlannerDetailResponse(
                planner.getPlannerId(),
                planner.getTitle(),
                planner.getStartDate(),
                planner.getEndDate(),
                planner.isShared(),
                planner.getInviteCode(),
                planner.getOwner().getNickname(),
                planner.getTotalBudget(),

                // 여행 대표 이미지
                planner.getCoverImageUrl(),
                planner.getRegion(),
                List.copyOf(planner.getThemes()),
                planner.getCompanionType(),

                normalizeNoteContent(
                        planner.getNoteContent()
                ),
                details,

                // 멤버 목록은 별도 Member API에서 조회
                List.of(),

                expenses
        );
    }


    @Transactional
    public PlannerDto.PlannerResponse updatePlanner(
            Long plannerId,
            String email,
            PlannerDto.UpdateRequest request
    ) {
        Planner planner =
                plannerRepository
                        .findById(
                                plannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "플래너를 찾을 수 없습니다."
                                        )
                        );


        if (
                !planner
                        .getOwner()
                        .getEmail()
                        .equals(
                                email
                        )
        ) {
            throw new RuntimeException(
                    "수정 권한이 없습니다."
            );
        }


        planner.update(
                request.getTitle(),
                request.getStartDate(),
                request.getEndDate(),
                request.isShared(),
                request.getTotalBudget()
        );


        // 태그는 요청에서 생략(null)하면 기존 값 유지, [] 또는 ""이면 삭제
        if (request.getThemes() != null) {
            planner.updateThemes(validateThemes(request.getThemes()));
        }
        if (request.getCompanionType() != null) {
            planner.updateCompanionType(validateCompanionType(request.getCompanionType()));
        }

        // 여행 대표 이미지 수정
        //
        // null -> 유지
        // ""   -> 삭제
        // URL  -> 변경
        planner.updateCoverImageUrl(
                request.getCoverImageUrl()
        );


        return toPlannerResponse(
                planner
        );
    }


    // -------------------------------------------------------------------------
    // Note
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.NoteResponse updateNote(
            Long plannerId,
            PlannerDto.UpdateNoteRequest request
    ) {
        Planner planner =
                plannerRepository
                        .findById(
                                plannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "플래너를 찾을 수 없습니다."
                                        )
                        );


        String noteContent =
                request.getNoteContent();


        if (
                noteContent == null
        ) {
            noteContent =
                    "[]";
        }


        planner.updateNoteContent(
                noteContent
        );
        plannerRealtimeService.sendNoteChanged(
                plannerId
        );

        return new PlannerDto.NoteResponse(
                planner.getPlannerId(),
                planner.getNoteContent()
        );
    }


    @Transactional
    public void deletePlanner(
            Long plannerId,
            String email
    ) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        // 본인이 참여 중인 플래너만 삭제하거나 나갈 수 있습니다.
        PlannerMember myMembership = plannerMemberRepository.findByUser_Email(email)
                .stream()
                .filter(member -> plannerId.equals(member.getPlanner().getPlannerId()))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("플래너에 참여 중인 사용자가 아닙니다."));

        if (planner.getOwner().getEmail().equals(email)) {
            // OWNER: 기존 전체 삭제 흐름을 그대로 유지합니다.
            plannerActivityLogService.deleteAllByPlanner(plannerId);
            chatRoomService.deletePlannerRoom(plannerId);
            plannerRepository.delete(planner);
            return;
        }

        // MEMBER: 플래너와 다른 멤버의 일정은 유지하고 본인의 멤버십만 삭제합니다.
        plannerMemberRepository.delete(myMembership);
    }


    // -------------------------------------------------------------------------
    // Shared TravelDetail
    // Timeline / Data / Note가 같은 TravelDetail을 사용
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.DetailResponse addDetail(
            Long plannerId,
            String email,
            PlannerDto.AddDetailRequest request
    ) {
        Planner planner =
                plannerRepository
                        .findById(
                                plannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "플래너를 찾을 수 없습니다."
                                        )
                        );


        boolean isCustom =
                request.getPlaceId() == null;


        if (
                !isCustom
        ) {

            validatePlaceExists(
                    request.getPlaceType(),
                    request.getPlaceId()
            );

        } else if (
                request.getCustomTitle() == null ||
                        request
                                .getCustomTitle()
                                .isBlank()
        ) {

            throw new RuntimeException(
                    "장소를 선택하거나 제목을 입력해주세요."
            );
        }


        TravelDetail detail =
                TravelDetail.builder()
                        .planner(
                                planner
                        )

                        .placeType(
                                isCustom
                                        ? null
                                        : request.getPlaceType()
                        )

                        .placeId(
                                isCustom
                                        ? null
                                        : request.getPlaceId()
                        )

                        .customTitle(
                                isCustom
                                        ? request.getCustomTitle()
                                        : null
                        )

                        .customLocation(
                                isCustom
                                        ? request.getCustomLocation()
                                        : null
                        )

                        .customTag(
                                request.getCustomTag()
                        )

                        .duration(
                                request.getDuration()
                        )

                        .time(
                                request.getTime()
                        )

                        .price(
                                request.getPrice()
                        )

                        .currency(
                                request.getCurrency() == null ||
                                        request
                                                .getCurrency()
                                                .isBlank()
                                        ? "₩"
                                        : request.getCurrency()
                        )

                        .dayNumber(
                                request.getDayNumber() == null
                                        ? 1
                                        : request.getDayNumber()
                        )

                        .travelOrder(
                                request.getTravelOrder() == null
                                        ? 1
                                        : request.getTravelOrder()
                        )

                        .memo(
                                request.getMemo()
                        )

                        // 사용자 직접 업로드 이미지
                        .customImageUrl(
                                request.getCustomImageUrl()
                        )

                        .build();


        travelDetailRepository.saveAndFlush(
                detail
        );
        plannerRegionService.refreshRegion(planner);

        recordDetailActivity(plannerId, email, PlannerActivityLog.ActionType.CREATED, detail);


        // ---------------------------------------------------------------------
        // 실시간 공동 편집
        // 일정이 추가되었음을 다른 클라이언트에게 알림
        // ---------------------------------------------------------------------

        plannerRealtimeService.sendDetailChanged(
                plannerId
        );


        return toDetailResponse(
                detail
        );
    }


    @Transactional
    public PlannerDto.DetailResponse updateDetail(
            Long detailId,
            String email,
            PlannerDto.UpdateDetailRequest request
    ) {
        TravelDetail detail =
                travelDetailRepository
                        .findById(
                                detailId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "일정을 찾을 수 없습니다."
                                        )
                        );


        java.util.List<Object> beforeContent = detailContentSnapshot(detail);

        detail.updateCustom(
                request.getDayNumber(),
                request.getTravelOrder(),
                request.getMemo(),
                request.getCustomTitle(),
                request.getCustomLocation(),
                request.getCustomTag(),
                request.getDuration(),
                request.getPrice(),
                request.getCurrency(),
                request.getTime(),

                // 사용자 직접 업로드 이미지
                request.getCustomImageUrl()
        );


        // ---------------------------------------------------------------------
        // 해당 일정이 속한 plannerId 확인
        // ---------------------------------------------------------------------

        Long plannerId =
                detail
                        .getPlanner()
                        .getPlannerId();


        // ---------------------------------------------------------------------
        // 실시간 공동 편집
        // 일정 수정 / 이동 / 순서 변경 등을 다른 클라이언트에게 알림
        // ---------------------------------------------------------------------

        plannerRegionService.refreshRegion(detail.getPlanner());

        if (!beforeContent.equals(detailContentSnapshot(detail))) {
            recordDetailActivity(plannerId, email, PlannerActivityLog.ActionType.UPDATED, detail);
        }

        plannerRealtimeService.sendDetailChanged(
                plannerId
        );


        return toDetailResponse(
                detail
        );
    }


    @Transactional
    public void deleteDetail(
            Long detailId,
            String email
    ) {
        TravelDetail detail =
                travelDetailRepository
                        .findById(
                                detailId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "일정을 찾을 수 없습니다."
                                        )
                        );


        // ---------------------------------------------------------------------
        // 삭제 전에 plannerId 확보
        // ---------------------------------------------------------------------

        Long plannerId =
                detail
                        .getPlanner()
                        .getPlannerId();


        recordDetailActivity(plannerId, email, PlannerActivityLog.ActionType.DELETED, detail);

        travelDetailRepository.delete(detail);
        travelDetailRepository.flush();
        plannerRegionService.refreshRegion(detail.getPlanner());


        // ---------------------------------------------------------------------
        // 실시간 공동 편집
        // 일정 삭제를 다른 클라이언트에게 알림
        // ---------------------------------------------------------------------

        plannerRealtimeService.sendDetailChanged(
                plannerId
        );
    }


    // -------------------------------------------------------------------------
    // Independent Expense
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.ExpenseResponse addExpense(
            Long plannerId,
            PlannerDto.AddExpenseRequest request
    ) {
        Planner planner =
                plannerRepository
                        .findById(
                                plannerId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "플래너를 찾을 수 없습니다."
                                        )
                        );


        PlannerExpense expense =
                PlannerExpense.builder()
                        .planner(
                                planner
                        )

                        .date(
                                request.getDate()
                        )

                        .time(
                                request.getTime()
                        )

                        .place(
                                request.getPlace()
                        )

                        .amount(
                                request.getAmount()
                        )

                        .category(
                                request.getCategory()
                        )

                        .memo(
                                request.getMemo()
                        )

                        .itemOrder(
                                request.getItemOrder()
                        )

                        .build();


        plannerExpenseRepository.save(
                expense
        );


        return toExpenseResponse(
                expense
        );
    }


    @Transactional
    public PlannerDto.ExpenseResponse updateExpense(
            Long expenseId,
            PlannerDto.UpdateExpenseRequest request
    ) {
        PlannerExpense expense =
                plannerExpenseRepository
                        .findById(
                                expenseId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "지출 항목을 찾을 수 없습니다."
                                        )
                        );


        expense.update(
                request.getDate(),
                request.getTime(),
                request.getPlace(),
                request.getAmount(),
                request.getCategory(),
                request.getMemo(),
                request.getItemOrder()
        );


        return toExpenseResponse(
                expense
        );
    }


    @Transactional
    public void deleteExpense(
            Long expenseId
    ) {
        PlannerExpense expense =
                plannerExpenseRepository
                        .findById(
                                expenseId
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "지출 항목을 찾을 수 없습니다."
                                        )
                        );


        plannerExpenseRepository.delete(
                expense
        );
    }


    // -------------------------------------------------------------------------
    // Mapping / validation
    // -------------------------------------------------------------------------

    private void recordDetailActivity(Long plannerId, String email,
                                      PlannerActivityLog.ActionType actionType,
                                      TravelDetail detail) {
        User actor = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        plannerActivityLogService.recordScheduleActivity(
                plannerId, actor.getUserId(), actionType,
                detail.getDetailId(), detailActivityName(detail));
    }

    private String detailActivityName(TravelDetail detail) {
        if (detail.getPlaceId() == null) {
            return detail.getCustomTitle();
        }
        if (detail.getPlaceType() == null) return "이름 없는 일정";
        Long id = detail.getPlaceId();
        return switch (detail.getPlaceType()) {
            case "PLACE" -> placeRepository.findById(id)
                    .map(Place::getPlaceName).orElse("이름 없는 일정");
            case "RESTAURANT" -> restaurantRepository.findById(id)
                    .map(Restaurant::getResName).orElse("이름 없는 일정");
            case "ACCOMMODATION" -> accommodationRepository.findById(id)
                    .map(Accommodation::getAccName).orElse("이름 없는 일정");
            default -> "이름 없는 일정";
        };
    }

    // 순서 및 날짜(dayNumber/travelOrder) 이동만으로는 로그를 만들지 않는다.
    private java.util.List<Object> detailContentSnapshot(TravelDetail detail) {
        return java.util.Arrays.asList(
                detail.getCustomTitle(), detail.getCustomLocation(),
                detail.getCustomTag(), detail.getDuration(), detail.getPrice(),
                detail.getCurrency(), detail.getTime(), detail.getMemo(),
                detail.getCustomImageUrl());
    }

    private void validatePlaceExists(
            String placeType,
            Long placeId
    ) {
        if (
                placeType == null ||
                        placeType.isBlank()
        ) {
            throw new RuntimeException(
                    "장소 타입이 필요합니다."
            );
        }


        boolean exists =
                switch (
                        placeType
                        ) {

                    case "PLACE" ->
                            placeRepository
                                    .existsById(
                                            placeId
                                    );

                    case "RESTAURANT" ->
                            restaurantRepository
                                    .existsById(
                                            placeId
                                    );

                    case "ACCOMMODATION" ->
                            accommodationRepository
                                    .existsById(
                                            placeId
                                    );

                    default ->
                            throw new RuntimeException(
                                    "알 수 없는 장소 타입입니다: "
                                            + placeType
                            );
                };


        if (
                !exists
        ) {
            throw new RuntimeException(
                    "장소를 찾을 수 없습니다."
            );
        }
    }


    // 공개 목록 전용 응답: 협업 초대 코드는 공개하지 않고 공유 토큰만 전달
    private PlannerDto.PlannerResponse toSharedPlannerResponse(Planner planner) {
        return new PlannerDto.PlannerResponse(
                planner.getPlannerId(), planner.getTitle(), planner.getStartDate(),
                planner.getEndDate(), planner.isShared(), null,
                planner.getOwner().getNickname(), planner.getTotalBudget(),
                planner.getCoverImageUrl(), planner.getRegion(),
                List.copyOf(planner.getThemes()), planner.getCompanionType(),
                planner.getShareToken()
        );
    }

    private PlannerDto.PlannerResponse toPlannerResponse(
            Planner planner
    ) {
        return new PlannerDto.PlannerResponse(
                planner.getPlannerId(),
                planner.getTitle(),
                planner.getStartDate(),
                planner.getEndDate(),
                planner.isShared(),
                planner.getInviteCode(),
                planner
                        .getOwner()
                        .getNickname(),
                planner.getTotalBudget(),

                // 여행 대표 이미지
                planner.getCoverImageUrl(),
                planner.getRegion(),
                List.copyOf(planner.getThemes()),
                planner.getCompanionType()
        );
    }


    private PlannerDto.ExpenseResponse toExpenseResponse(
            PlannerExpense expense
    ) {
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


    /**
     * 프론트가 실제로 사용하는 DetailResponse 생성.
     *
     * 이미지 우선순위:
     *
     * 1. 사용자가 직접 업로드한 customImageUrl
     * 2. DB 장소의 기본 이미지
     * 3. 자유입력 일정이면 이름/주소 기반 기존 장소 이미지 검색
     * 4. 없으면 null
     */
    private PlannerDto.DetailResponse toDetailResponse(
            TravelDetail detail
    ) {
        String name =
                null;

        String address =
                null;


        Double lat =
                null;

        Double lng =
                null;


        String imageUrl =
                null;


        // ---------------------------------------------------------------------
        // 자유 입력 일정
        // ---------------------------------------------------------------------

        if (
                detail.getPlaceId() == null
        ) {

            name =
                    detail.getCustomTitle();


            address =
                    detail.getCustomLocation();


            if (
                    name != null &&
                            !name.isBlank()
            ) {

                imageUrl =
                        findImageUrlByNameAndAddress(
                                name,
                                address
                        );
            }

        } else {

            // -----------------------------------------------------------------
            // 실제 장소 DB 기반 일정
            // -----------------------------------------------------------------

            switch (
                    detail.getPlaceType()
            ) {

                case "PLACE" -> {

                    Place place =
                            placeRepository
                                    .findById(
                                            detail.getPlaceId()
                                    )
                                    .orElse(
                                            null
                                    );


                    if (
                            place != null
                    ) {

                        name =
                                place.getPlaceName();


                        address =
                                place.getAddress();


                        lat =
                                place.getLatitude();


                        lng =
                                place.getLongitude();


                        imageUrl =
                                place.getPlaceImageUrl();
                    }
                }


                case "RESTAURANT" -> {

                    Restaurant restaurant =
                            restaurantRepository
                                    .findById(
                                            detail.getPlaceId()
                                    )
                                    .orElse(
                                            null
                                    );


                    if (
                            restaurant != null
                    ) {

                        name =
                                restaurant.getResName();


                        address =
                                restaurant.getAddress();


                        lat =
                                restaurant.getLatitude();


                        lng =
                                restaurant.getLongitude();


                        imageUrl =
                                restaurant.getPlaceImageUrl();
                    }
                }


                case "ACCOMMODATION" -> {

                    Accommodation accommodation =
                            accommodationRepository
                                    .findById(
                                            detail.getPlaceId()
                                    )
                                    .orElse(
                                            null
                                    );


                    if (
                            accommodation != null
                    ) {

                        name =
                                accommodation.getAccName();


                        address =
                                accommodation.getAddress();


                        lat =
                                accommodation.getLatitude();


                        lng =
                                accommodation.getLongitude();


                        imageUrl =
                                accommodation.getPlaceImageUrl();
                    }
                }


                default -> {
                    // 기존 잘못된 데이터가 있어도
                    // 조회 전체가 깨지지 않도록
                    // 아무 처리하지 않는다.
                }
            }
        }


        // ---------------------------------------------------------------------
        // 사용자 업로드 이미지가 있으면 최우선
        // ---------------------------------------------------------------------

        if (
                detail.getCustomImageUrl() != null &&
                        !detail
                                .getCustomImageUrl()
                                .isBlank()
        ) {

            imageUrl =
                    detail.getCustomImageUrl();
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

                detail.getTime(),


                detail.getPrice(),

                detail.getCurrency(),


                detail.getDayNumber(),

                detail.getTravelOrder(),


                detail.getMemo()
        );
    }


    /**
     * 기존 planner.note_content가 null이어도
     * 프론트가 항상 JSON 배열처럼 처리할 수 있도록 한다.
     */
    private String normalizeNoteContent(
            String noteContent
    ) {
        return noteContent == null
                ? "[]"
                : noteContent;
    }


    /**
     * 자유 입력 장소에서 기존 장소 DB 이미지가 존재하는지
     * 이름/주소를 기준으로 찾아본다.
     */
    private String findImageUrlByNameAndAddress(
            String name,
            String address
    ) {

        List<Place> places =
                placeRepository.search(
                        name,
                        null,
                        null
                );


        for (
                Place place
                : places
        ) {

            if (
                    isAddressMatch(
                            place.getAddress(),
                            address
                    )
            ) {

                return place
                        .getPlaceImageUrl();
            }
        }


        List<Restaurant> restaurants =
                restaurantRepository.search(
                        name,
                        null
                );


        for (
                Restaurant restaurant
                : restaurants
        ) {

            if (
                    isAddressMatch(
                            restaurant.getAddress(),
                            address
                    )
            ) {

                return restaurant
                        .getPlaceImageUrl();
            }
        }


        List<Accommodation> accommodations =
                accommodationRepository.search(
                        name,
                        null
                );


        for (
                Accommodation accommodation
                : accommodations
        ) {

            if (
                    isAddressMatch(
                            accommodation.getAddress(),
                            address
                    )
            ) {

                return accommodation
                        .getPlaceImageUrl();
            }
        }


        return null;
    }


    private boolean isAddressMatch(
            String dbAddress,
            String inputAddress
    ) {
        if (
                inputAddress == null ||
                        inputAddress.isBlank()
        ) {

            return true;
        }


        if (
                dbAddress == null
        ) {

            return false;
        }


        return dbAddress.contains(
                inputAddress
        ) ||
                inputAddress.contains(
                        dbAddress
                );
    }
}
