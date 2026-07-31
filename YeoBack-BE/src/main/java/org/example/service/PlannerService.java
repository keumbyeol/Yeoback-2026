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

        return new PlannerDto.PlannerDetailResponse(
                planner.getPlannerId(),
                planner.getTitle(),
                planner.getStartDate(),
                planner.getEndDate(),
                planner.isShared(),
                planner.getInviteCode(),
                planner.getOwner().getNickname(),
                details,
                members
        );
    }

    @Transactional
    public PlannerDto.PlannerResponse updatePlanner(Long plannerId, String email, PlannerDto.UpdateRequest request) {
        Planner planner = plannerRepository.findById(plannerId)
                .orElseThrow(() -> new RuntimeException("플래너를 찾을 수 없습니다."));

        if (!planner.getOwner().getEmail().equals(email)) {
            throw new RuntimeException("수정 권한이 없습니다.");
        }

        planner.update(request.getTitle(), request.getStartDate(), request.getEndDate(), request.isShared());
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

        // 넘어온 타입에 해당하는 테이블에 실제로 존재하는지 확인
        validatePlaceExists(request.getPlaceType(), request.getPlaceId());

        TravelDetail detail = TravelDetail.builder()
                .planner(planner)
                .placeType(request.getPlaceType())
                .placeId(request.getPlaceId())
                .dayNumber(request.getDayNumber())
                .travelOrder(request.getTravelOrder())
                .memo(request.getMemo())
                .build();

        travelDetailRepository.save(detail);
        PlannerDto.DetailResponse response = toDetailResponse(detail);

        broadcast(plannerId, "DETAIL_ADDED", response);
        return response;
    }

    @Transactional
    public PlannerDto.DetailResponse updateDetail(Long detailId, PlannerDto.UpdateDetailRequest request) {
        TravelDetail detail = travelDetailRepository.findById(detailId)
                .orElseThrow(() -> new RuntimeException("일정을 찾을 수 없습니다."));

        detail.update(request.getDayNumber(), request.getTravelOrder(), request.getMemo());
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

        broadcast(plannerId, "DETAIL_DELETED", detailId);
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
                planner.getOwner().getNickname()
        );
    }

    // placeType에 따라 알맞은 테이블에서 이름/주소/좌표를 가져와서 채움
    private PlannerDto.DetailResponse toDetailResponse(TravelDetail detail) {
        String name = null;
        String address = null;
        Double lat = null;
        Double lng = null;

        switch (detail.getPlaceType()) {
            case "PLACE" -> {
                Place p = placeRepository.findById(detail.getPlaceId()).orElse(null);
                if (p != null) {
                    name = p.getPlaceName();
                    address = p.getAddress();
                    lat = p.getLatitude();
                    lng = p.getLongitude();
                }
            }
            case "RESTAURANT" -> {
                Restaurant r = restaurantRepository.findById(detail.getPlaceId()).orElse(null);
                if (r != null) {
                    name = r.getResName();
                    address = r.getAddress();
                    lat = r.getLatitude();
                    lng = r.getLongitude();
                }
            }
            case "ACCOMMODATION" -> {
                Accommodation a = accommodationRepository.findById(detail.getPlaceId()).orElse(null);
                if (a != null) {
                    name = a.getAccName();
                    address = a.getAddress();
                    lat = a.getLatitude();
                    lng = a.getLongitude();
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
                detail.getDayNumber(),
                detail.getTravelOrder(),
                detail.getMemo()
        );
    }
}