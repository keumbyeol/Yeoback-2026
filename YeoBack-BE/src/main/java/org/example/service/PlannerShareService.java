
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.PlannerDto;
import org.example.dto.PlannerShareDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PlannerShareService {

    private final PlannerRepository plannerRepository;
    private final PlannerMemberRepository plannerMemberRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final UserRepository userRepository;

    private final PlannerService plannerService;
    private final PlannerRegionService plannerRegionService;
    private final ChatRoomService chatRoomService;

    // 공유 토큰으로 원본 플래너 조회
    private Planner findSharedPlanner(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "유효하지 않은 공유 링크입니다."
            );
        }

        return plannerRepository.findByShareToken(token)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "공유된 여행을 찾을 수 없습니다."
                        )
                );
    }

    // 공유 링크 생성
    @Transactional
    public PlannerShareDto.ShareResponse createShare(
            Long plannerId,
            String email
    ) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "플래너를 찾을 수 없습니다."
                        )
                );

        // 원본 플래너 소유자만 공유 링크 생성 가능
        if (!planner.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "공유 링크 생성 권한이 없습니다."
            );
        }

        String token = planner.createShareToken();

        return new PlannerShareDto.ShareResponse(
                token,
                "/share/" + token
        );
    }

    // 공유 여행 읽기 전용 미리보기
    @Transactional(readOnly = true)
    public PlannerShareDto.PreviewResponse getPreview(
            String token
    ) {
        Planner planner = findSharedPlanner(token);

        // 기존 플래너 조회 로직 재사용
        // 이 과정에서는 새로운 여행을 저장하지 않음
        PlannerDto.PlannerDetailResponse detail =
                plannerService.getPlanner(planner.getPlannerId());

        return new PlannerShareDto.PreviewResponse(
                detail.getTitle(),
                detail.getStartDate(),
                detail.getEndDate(),
                detail.getOwnerNickname(),
                detail.getTotalBudget(),
                detail.getCoverImageUrl(),
                detail.getRegion(),
                detail.getThemes(),
                detail.getCompanionType(),
                detail.getDetails(),
                true
        );
    }

    // 공유 여행을 내 플래너로 불러오기
    @Transactional
    public PlannerDto.PlannerResponse importPlanner(
            String token,
            String email
    ) {
        Planner source = findSharedPlanner(token);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "사용자를 찾을 수 없습니다."
                        )
                );

        // 새로운 플래너 생성
        Planner newPlanner = Planner.builder()
                .owner(user)
                .title(source.getTitle())
                .startDate(source.getStartDate())
                .endDate(source.getEndDate())
                .shared(false)
                .totalBudget(source.getTotalBudget())
                .coverImageUrl(source.getCoverImageUrl())
                .themes(
                        source.getThemes() == null
                                ? new ArrayList<>()
                                : new ArrayList<>(source.getThemes())
                )
                .companionType(source.getCompanionType())
                .noteContent(
                        source.getNoteContent() == null
                                ? "[]"
                                : source.getNoteContent()
                )
                .inviteCode(Planner.generateInviteCode())
                // 복사본은 기본적으로 공유되지 않음
                .shareToken(null)
                .build();

        plannerRepository.save(newPlanner);

        // 불러온 사용자를 새 플래너의 OWNER로 등록
        PlannerMember ownerMember = PlannerMember.builder()
                .planner(newPlanner)
                .user(user)
                .role(PlannerMemberRole.OWNER)
                .build();

        plannerMemberRepository.save(ownerMember);

        // 복사본 전용 채팅방 생성
        chatRoomService.getOrCreatePlannerRoom(
                email,
                newPlanner.getPlannerId()
        );

        // 원본 타임라인 일정 조회
        List<TravelDetail> sourceDetails =
                travelDetailRepository
                        .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(
                                source.getPlannerId()
                        );

        // 원본 일정의 모든 필드를 새 일정으로 복사
        // detailId는 복사하지 않아 새로운 ID가 발급됨
        List<TravelDetail> copiedDetails = new ArrayList<>();

        for (TravelDetail detail : sourceDetails) {

            TravelDetail copiedDetail = TravelDetail.builder()
                    .planner(newPlanner)
                    .placeType(detail.getPlaceType())
                    .placeId(detail.getPlaceId())
                    .customTitle(detail.getCustomTitle())
                    .customLocation(detail.getCustomLocation())
                    .customTag(detail.getCustomTag())
                    .duration(detail.getDuration())
                    .time(detail.getTime())
                    .price(detail.getPrice())
                    .currency(detail.getCurrency())
                    .dayNumber(detail.getDayNumber())
                    .travelOrder(detail.getTravelOrder())
                    .memo(detail.getMemo())
                    .customImageUrl(detail.getCustomImageUrl())
                    .build();

            copiedDetails.add(copiedDetail);
        }

        travelDetailRepository.saveAll(copiedDetails);
        travelDetailRepository.flush();

        // 복사된 일정에 맞춰 지역 갱신
        plannerRegionService.refreshRegion(newPlanner);

        // 기존 응답 DTO 형식 그대로 반환
        return new PlannerDto.PlannerResponse(
                newPlanner.getPlannerId(),
                newPlanner.getTitle(),
                newPlanner.getStartDate(),
                newPlanner.getEndDate(),
                newPlanner.isShared(),
                newPlanner.getInviteCode(),
                user.getNickname(),
                newPlanner.getTotalBudget(),
                newPlanner.getCoverImageUrl(),
                newPlanner.getRegion(),
                List.copyOf(newPlanner.getThemes()),
                newPlanner.getCompanionType()
        );
    }

    // 공유 링크 비활성화
    @Transactional
    public void revokeShare(
            Long plannerId,
            String email
    ) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "플래너를 찾을 수 없습니다."
                        )
                );

        if (!planner.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "공유 해제 권한이 없습니다."
            );
        }

        planner.revokeShareToken();
    }
}
