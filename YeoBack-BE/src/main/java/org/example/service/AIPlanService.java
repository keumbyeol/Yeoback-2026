package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.TravelDto;
import org.example.entity.Travel;
import org.example.entity.TravelDetail;
import org.example.repository.TravelDetailRepository;
import org.example.repository.TravelRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AIPlanService {

    private final TravelRepository travelRepository;
    private final TravelDetailRepository travelDetailRepository;

    // AI 결과값 여행 DB에 저장
    @Transactional
    public void saveAiPlanToTravel(Long travelId, TravelDto.AiPlanResponse aiPlanResponse) {
        Travel travel = travelRepository.findById(travelId)
                .orElseThrow(() -> new RuntimeException("여행을 찾을 수 없습니다."));

        // 기존 AI 생성 일정 삭제 (재생성 시)
        travelDetailRepository.deleteByTravel_TravelIdAndIsAiGenerated(travelId, true);

        // AI 결과 저장
        List<TravelDetail> details = aiPlanResponse.getRecommendedDetails().stream()
                .map(place -> TravelDetail.builder()
                        .travel(travel)
                        .dayNumber(place.getDayNumber())
                        .travelOrder(place.getTravelOrder())
                        .placeName(place.getPlaceName())
                        .location(place.getLocation())
                        .admissionFee(place.getAdmissionFee())
                        .seasonTip(place.getSeasonTip())
                        .recommendFood(place.getRecommendFood())
                        .clothingGuide(place.getClothingGuide())
                        .isAiGenerated(true)
                        .build())
                .collect(Collectors.toList());

        travelDetailRepository.saveAll(details);
    }

    // AI 생성 일정 조회
    @Transactional(readOnly = true)
    public List<TravelDto.AiDetailResponse> getAiDetails(Long travelId) {
        return travelDetailRepository.findByTravel_TravelIdAndIsAiGeneratedOrderByDayNumberAscTravelOrderAsc(travelId, true)
                .stream()
                .map(detail -> new TravelDto.AiDetailResponse(
                        detail.getDetailId(),
                        detail.getDayNumber(),
                        detail.getTravelOrder(),
                        detail.getPlaceName(),
                        detail.getLocation(),
                        detail.getAdmissionFee(),
                        detail.getSeasonTip(),
                        detail.getRecommendFood(),
                        detail.getClothingGuide()
                ))
                .collect(Collectors.toList());
    }
}
