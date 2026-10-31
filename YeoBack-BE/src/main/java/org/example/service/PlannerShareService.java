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

    private Planner findSharedPlanner(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "유효하지 않은 공유 정보입니다.");
        }
        Planner planner = plannerRepository.findByShareToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "공유된 여행을 찾을 수 없습니다."));
        if (!planner.isShared()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "공유가 해제된 여행입니다.");
        }
        return planner;
    }

    @Transactional
    public PlannerShareDto.ShareResponse createShare(Long plannerId, String email) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "플래너를 찾을 수 없습니다."));
        if (!planner.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "공유 권한이 없습니다.");
        }
        planner.publishShare();
        return new PlannerShareDto.ShareResponse(planner.getShareToken(), "/share/" + planner.getShareToken());
    }

    @Transactional(readOnly = true)
    public PlannerShareDto.PreviewResponse getPreview(String token) {
        Planner planner = findSharedPlanner(token);
        PlannerDto.PlannerDetailResponse detail = plannerService.getPlanner(planner.getPlannerId());
        return new PlannerShareDto.PreviewResponse(
                detail.getTitle(), detail.getStartDate(), detail.getEndDate(),
                detail.getOwnerNickname(), detail.getTotalBudget(), detail.getCoverImageUrl(),
                detail.getRegion(), detail.getThemes(), detail.getCompanionType(),
                detail.getDetails(), true
        );
    }

    @Transactional
    public PlannerDto.PlannerResponse importPlanner(String token, String email) {
        Planner source = findSharedPlanner(token);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "사용자를 찾을 수 없습니다."));
        Planner newPlanner = Planner.builder()
                .owner(user).title(source.getTitle())
                .startDate(source.getStartDate()).endDate(source.getEndDate())
                .shared(false).totalBudget(source.getTotalBudget())
                .coverImageUrl(source.getCoverImageUrl())
                .themes(source.getThemes() == null ? new ArrayList<>() : new ArrayList<>(source.getThemes()))
                .companionType(source.getCompanionType())
                .noteContent(source.getNoteContent() == null ? "[]" : source.getNoteContent())
                .inviteCode(Planner.generateInviteCode())
                .shareToken(null)
                .build();
        plannerRepository.save(newPlanner);
        PlannerMember ownerMember = PlannerMember.builder()
                .planner(newPlanner).user(user).role(PlannerMemberRole.OWNER).build();
        plannerMemberRepository.save(ownerMember);
        chatRoomService.getOrCreatePlannerRoom(email, newPlanner.getPlannerId());

        List<TravelDetail> sourceDetails = travelDetailRepository
                .findByPlanner_PlannerIdOrderByDayNumberAscTravelOrderAsc(source.getPlannerId());
        List<TravelDetail> copiedDetails = new ArrayList<>();
        for (TravelDetail detail : sourceDetails) {
            copiedDetails.add(TravelDetail.builder()
                    .planner(newPlanner)
                    .placeType(detail.getPlaceType()).placeId(detail.getPlaceId())
                    .customTitle(detail.getCustomTitle()).customLocation(detail.getCustomLocation())
                    .customTag(detail.getCustomTag()).duration(detail.getDuration())
                    .time(detail.getTime()).price(detail.getPrice()).currency(detail.getCurrency())
                    .dayNumber(detail.getDayNumber()).travelOrder(detail.getTravelOrder())
                    .memo(detail.getMemo()).customImageUrl(detail.getCustomImageUrl())
                    .build());
        }
        travelDetailRepository.saveAll(copiedDetails);
        travelDetailRepository.flush();
        plannerRegionService.refreshRegion(newPlanner);
        return new PlannerDto.PlannerResponse(
                newPlanner.getPlannerId(), newPlanner.getTitle(), newPlanner.getStartDate(),
                newPlanner.getEndDate(), newPlanner.isShared(), newPlanner.getInviteCode(),
                user.getNickname(), newPlanner.getTotalBudget(), newPlanner.getCoverImageUrl(),
                newPlanner.getRegion(), List.copyOf(newPlanner.getThemes()),
                newPlanner.getCompanionType()
        );
    }

    @Transactional
    public void revokeShare(Long plannerId, String email) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "플래너를 찾을 수 없습니다."));
        if (!planner.getOwner().getEmail().equals(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "공유 해제 권한이 없습니다.");
        }
        planner.unpublishShare();
    }
}
