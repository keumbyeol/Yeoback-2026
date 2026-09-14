package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerDto;
import org.example.dto.PlannerEventDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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


    private void broadcast(
            Long plannerId,
            String type,
            Object payload
    ) {
        messagingTemplate.convertAndSend(
                "/sub/planners/" + plannerId,
                new PlannerEventDto(
                        type,
                        payload
                )
        );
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

                        .noteContent("[]")
                        .inviteCode(
                                Planner.generateInviteCode()
                        )
                        .build();


        plannerRepository.save(
                planner
        );


        TravelGroup group =
                TravelGroup.builder()
                        .planner(planner)
                        .user(user)
                        .role("Owner")
                        .build();


        travelGroupRepository.save(
                group
        );


        return toPlannerResponse(
                planner
        );
    }


    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getMyPlanners(
            String email
    ) {
        return plannerRepository
                .findByOwner_Email(email)
                .stream()
                .map(
                        this::toPlannerResponse
                )
                .collect(
                        Collectors.toList()
                );
    }


    @Transactional(readOnly = true)
    public List<PlannerDto.PlannerResponse> getJoinedPlanners(
            String email
    ) {
        return travelGroupRepository
                .findByUser_Email(email)
                .stream()
                .map(
                        group ->
                                toPlannerResponse(
                                        group.getPlanner()
                                )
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
                        this::toPlannerResponse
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


        TravelGroup group =
                TravelGroup.builder()
                        .planner(
                                newPlanner
                        )
                        .user(user)
                        .role("Owner")
                        .build();


        travelGroupRepository.save(
                group
        );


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


        List<PlannerDto.MemberResponse> members =
                travelGroupRepository
                        .findByPlanner_PlannerId(
                                plannerId
                        )
                        .stream()
                        .map(
                                group ->
                                        new PlannerDto.MemberResponse(
                                                group.getMemberId(),
                                                group.getUser().getEmail(),
                                                group.getUser().getNickname(),
                                                group.getRole()
                                        )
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

                normalizeNoteContent(
                        planner.getNoteContent()
                ),
                details,
                members,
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


        // 여행 대표 이미지 수정
        //
        // null -> 유지
        // ""   -> 삭제
        // URL  -> 변경
        planner.updateCoverImageUrl(
                request.getCoverImageUrl()
        );


        PlannerDto.PlannerResponse response =
                toPlannerResponse(
                        planner
                );


        broadcast(
                plannerId,
                "PLANNER_UPDATED",
                response
        );


        return response;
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


        PlannerDto.NoteResponse response =
                new PlannerDto.NoteResponse(
                        planner.getPlannerId(),
                        planner.getNoteContent()
                );


        broadcast(
                plannerId,
                "NOTE_UPDATED",
                response
        );


        return response;
    }


    @Transactional
    public void deletePlanner(
            Long plannerId,
            String email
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
                    "삭제 권한이 없습니다."
            );
        }


        plannerRepository.delete(
                planner
        );


        broadcast(
                plannerId,
                "PLANNER_DELETED",
                plannerId
        );
    }


    // -------------------------------------------------------------------------
    // Member / sharing
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.PlannerResponse joinPlanner(
            String email,
            PlannerDto.JoinRequest request
    ) {
        User user =
                userRepository
                        .findByEmail(
                                email
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "사용자를 찾을 수 없습니다."
                                        )
                        );


        Planner planner =
                plannerRepository
                        .findByInviteCode(
                                request.getInviteCode()
                        )
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "존재하지 않는 초대 코드입니다."
                                        )
                        );


        if (
                travelGroupRepository
                        .existsByPlanner_PlannerIdAndUser_Email(
                                planner.getPlannerId(),
                                email
                        )
        ) {
            throw new RuntimeException(
                    "이미 참여 중인 플래너입니다."
            );
        }


        TravelGroup group =
                TravelGroup.builder()
                        .planner(planner)
                        .user(user)
                        .role("Member")
                        .build();


        travelGroupRepository.save(
                group
        );


        PlannerDto.MemberResponse memberResponse =
                new PlannerDto.MemberResponse(
                        group.getMemberId(),
                        user.getEmail(),
                        user.getNickname(),
                        group.getRole()
                );


        broadcast(
                planner.getPlannerId(),
                "MEMBER_JOINED",
                memberResponse
        );


        return toPlannerResponse(
                planner
        );
    }


    @Transactional
    public void removeMember(
            Long plannerId,
            String ownerEmail,
            String targetEmail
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
                                ownerEmail
                        )
        ) {
            throw new RuntimeException(
                    "추방 권한이 없습니다."
            );
        }


        if (
                ownerEmail.equals(
                        targetEmail
                )
        ) {
            throw new RuntimeException(
                    "방장은 추방할 수 없습니다."
            );
        }


        if (
                !travelGroupRepository
                        .existsByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                targetEmail
                        )
        ) {
            throw new RuntimeException(
                    "해당 일행을 찾을 수 없습니다."
            );
        }


        travelGroupRepository
                .deleteByPlanner_PlannerIdAndUser_Email(
                        plannerId,
                        targetEmail
                );


        broadcast(
                plannerId,
                "MEMBER_REMOVED",
                targetEmail
        );
    }


    @Transactional
    public void leavePlanner(
            Long plannerId,
            String email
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
                planner
                        .getOwner()
                        .getEmail()
                        .equals(
                                email
                        )
        ) {
            throw new RuntimeException(
                    "방장은 플래너를 나갈 수 없습니다. 플래너를 삭제해주세요."
            );
        }


        if (
                !travelGroupRepository
                        .existsByPlanner_PlannerIdAndUser_Email(
                                plannerId,
                                email
                        )
        ) {
            throw new RuntimeException(
                    "참여 중인 플래너가 아닙니다."
            );
        }


        travelGroupRepository
                .deleteByPlanner_PlannerIdAndUser_Email(
                        plannerId,
                        email
                );


        broadcast(
                plannerId,
                "MEMBER_LEFT",
                email
        );
    }


    // -------------------------------------------------------------------------
    // Shared TravelDetail
    // Timeline / Data / Note가 같은 TravelDetail을 사용
    // -------------------------------------------------------------------------

    @Transactional
    public PlannerDto.DetailResponse addDetail(
            Long plannerId,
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


        travelDetailRepository.save(
                detail
        );


        PlannerDto.DetailResponse response =
                toDetailResponse(
                        detail
                );


        broadcast(
                plannerId,
                "DETAIL_ADDED",
                response
        );


        return response;
    }


    @Transactional
    public PlannerDto.DetailResponse updateDetail(
            Long detailId,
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


        PlannerDto.DetailResponse response =
                toDetailResponse(
                        detail
                );


        broadcast(
                detail
                        .getPlanner()
                        .getPlannerId(),
                "DETAIL_UPDATED",
                response
        );


        return response;
    }


    @Transactional
    public void deleteDetail(
            Long detailId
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


        Long plannerId =
                detail
                        .getPlanner()
                        .getPlannerId();


        travelDetailRepository.delete(
                detail
        );


        broadcast(
                plannerId,
                "DETAIL_DELETED",
                detailId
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


        PlannerDto.ExpenseResponse response =
                toExpenseResponse(
                        expense
                );


        broadcast(
                plannerId,
                "EXPENSE_ADDED",
                response
        );


        return response;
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


        Long plannerId =
                expense
                        .getPlanner()
                        .getPlannerId();


        PlannerDto.ExpenseResponse response =
                toExpenseResponse(
                        expense
                );


        broadcast(
                plannerId,
                "EXPENSE_UPDATED",
                response
        );


        return response;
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


        Long plannerId =
                expense
                        .getPlanner()
                        .getPlannerId();


        plannerExpenseRepository.delete(
                expense
        );


        broadcast(
                plannerId,
                "EXPENSE_DELETED",
                expenseId
        );
    }


    // -------------------------------------------------------------------------
    // Mapping / validation
    // -------------------------------------------------------------------------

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
                planner.getCoverImageUrl()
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
                        null, null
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