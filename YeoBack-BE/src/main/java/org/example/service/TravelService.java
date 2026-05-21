package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.TravelDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TravelService {

    private final TravelRepository travelRepository;
    private final TravelDetailRepository travelDetailRepository;
    private final TravelGroupRepository travelGroupRepository;
    private final UserRepository userRepository;
    private final DestinationRepository destinationRepository;

    // 여행 생성
    @Transactional
    public TravelDto.TravelResponse createTravel(String loginId, TravelDto.CreateRequest request) {
        User user = userRepository.findByLoginId(loginId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Travel travel = Travel.builder()
                .owner(user)
                .title(request.getTitle())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .inviteCode(Travel.generateInviteCode())
                .build();

        travelRepository.save(travel);

        TravelGroup group = TravelGroup.builder()
                .travel(travel)
                .user(user)
                .build();
        travelGroupRepository.save(group);

        return toTravelResponse(travel);
    }

    // 내 여행 목록 조회 (내가 만든 여행)
    @Transactional(readOnly = true)
    public List<TravelDto.TravelResponse> getMyTravels(String loginId) {
        return travelRepository.findByOwner_LoginId(loginId).stream()
                .map(this::toTravelResponse)
                .collect(Collectors.toList());
    }

    // 내가 참여한 여행 목록 (일행으로 참여한 여행 포함)
    @Transactional(readOnly = true)
    public List<TravelDto.TravelResponse> getJoinedTravels(String loginId) {
        return travelGroupRepository.findByUser_LoginId(loginId).stream()
                .map(group -> toTravelResponse(group.getTravel()))
                .collect(Collectors.toList());
    }

    // 여행 상세 조회 (일정 + 일행 포함)
    @Transactional(readOnly = true)
    public TravelDto.TravelDetailResponse getTravel(Long travelId) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        List<TravelDto.DetailResponse> details = travelDetailRepository
                .findByTravel_TravelIdOrderByDayNumberAscTravelOrderAsc(travelId)
                .stream()
                .map(this::toDetailResponse)
                .collect(Collectors.toList());

        List<TravelDto.MemberResponse> members = travelGroupRepository
                .findByTravel_TravelId(travelId).stream()
                .map(group -> new TravelDto.MemberResponse(
                        group.getGroupId(),
                        group.getUser().getLoginId(),
                        group.getUser().getNickname(),
                        group.getUser().getLoginId().equals(travel.getOwner().getLoginId())
                ))
                .collect(Collectors.toList());

        return new TravelDto.TravelDetailResponse(
                travel.getTravelId(),
                travel.getTitle(),
                travel.getStartDate(),
                travel.getEndDate(),
                travel.getInviteCode(),
                travel.getOwner().getNickname(),
                details,
                members
        );
    }

    // 여행 수정
    @Transactional
    public TravelDto.TravelResponse updateTravel(Long travelId, String loginId, TravelDto.UpdateRequest request) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        if (!travel.getOwner().getLoginId().equals(loginId)) {
            throw new RuntimeException("수정 권한이 없습니다.");
        }

        travel.update(request.getTitle(), request.getStartDate(), request.getEndDate());
        return toTravelResponse(travel);
    }

    // 여행 삭제
    @Transactional
    public void deleteTravel(Long travelId, String loginId) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        if (!travel.getOwner().getLoginId().equals(loginId)) {
            throw new RuntimeException("삭제 권한이 없습니다.");
        }

        travelRepository.delete(travel);
    }

    // 초대 코드로 일행 참여
    @Transactional
    public TravelDto.TravelResponse joinTravel(String loginId, TravelDto.JoinRequest request) {
        User user = userRepository.findByLoginId(loginId)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        Travel travel = travelRepository.findByInviteCode(request.getInviteCode())
                .orElseThrow(() -> new RuntimeException("존재하지 않는 초대 코드입니다."));

        if (travelGroupRepository.existsByTravel_TravelIdAndUser_LoginId(travel.getTravelId(), loginId)) {
            throw new RuntimeException("이미 참여 중인 여행입니다.");
        }

        TravelGroup group = TravelGroup.builder()
                .travel(travel)
                .user(user)
                .build();
        travelGroupRepository.save(group);

        return toTravelResponse(travel);
    }

    // 일행 추방 (방장만 가능)
    @Transactional
    public void removeMember(Long travelId, String ownerLoginId, String targetLoginId) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        if (!travel.getOwner().getLoginId().equals(ownerLoginId)) {
            throw new RuntimeException("추방 권한이 없습니다.");
        }

        if (ownerLoginId.equals(targetLoginId)) {
            throw new RuntimeException("방장은 추방할 수 없습니다.");
        }

        if (!travelGroupRepository.existsByTravel_TravelIdAndUser_LoginId(travelId, targetLoginId)) {
            throw new RuntimeException("해당 일행을 찾을 수 없습니다.");
        }

        travelGroupRepository.deleteByTravel_TravelIdAndUser_LoginId(travelId, targetLoginId);
    }

    // 여행 나가기
    @Transactional
    public void leaveTravel(Long travelId, String loginId) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        if (travel.getOwner().getLoginId().equals(loginId)) {
            throw new RuntimeException("방장은 여행을 나갈 수 없습니다. 여행을 삭제해주세요.");
        }

        if (!travelGroupRepository.existsByTravel_TravelIdAndUser_LoginId(travelId, loginId)) {
            throw new RuntimeException("참여 중인 여행이 아닙니다.");
        }

        travelGroupRepository.deleteByTravel_TravelIdAndUser_LoginId(travelId, loginId);
    }

    // 일정 상세 추가
    @Transactional
    public TravelDto.DetailResponse addDetail(Long travelId, TravelDto.AddDetailRequest request) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        Destination destination = destinationRepository.findById(request.getDestId())
                .orElseThrow(() -> new RuntimeException("장소를 찾을 수 없습니다."));

        TravelDetail detail = TravelDetail.builder()
                .travel(travel)
                .destination(destination)
                .dayNumber(request.getDayNumber())
                .travelOrder(request.getTravelOrder())
                .memo(request.getMemo())
                .build();

        travelDetailRepository.save(detail);
        return toDetailResponse(detail);
    }

    // 일정 상세 수정
    @Transactional
    public TravelDto.DetailResponse updateDetail(Long detailId, TravelDto.UpdateDetailRequest request) {
        TravelDetail detail = travelDetailRepository.findById(detailId)
                .orElseThrow(() -> new RuntimeException("일정을 찾을 수 없습니다."));

        detail.update(request.getDayNumber(), request.getTravelOrder(), request.getMemo());
        return toDetailResponse(detail);
    }

    // 일정 상세 삭제
    @Transactional
    public void deleteDetail(Long detailId) {
        TravelDetail detail = travelDetailRepository.findById(detailId)
                .orElseThrow(() -> new RuntimeException("일정을 찾을 수 없습니다."));
        travelDetailRepository.delete(detail);
    }

    // 변환 메서드
    private TravelDto.TravelResponse toTravelResponse(Travel travel) {
        return new TravelDto.TravelResponse(
                travel.getTravelId(),
                travel.getTitle(),
                travel.getStartDate(),
                travel.getEndDate(),
                travel.getInviteCode(),
                travel.getOwner().getNickname()
        );
    }

    private TravelDto.DetailResponse toDetailResponse(TravelDetail detail) {
        return new TravelDto.DetailResponse(
                detail.getDetailId(),
                detail.getDestination().getDestId(),
                detail.getDestination().getName(),
                detail.getDestination().getAddress(),
                detail.getDestination().getLatitude(),
                detail.getDestination().getLongitude(),
                detail.getDayNumber(),
                detail.getTravelOrder(),
                detail.getMemo()
        );
    }
}
