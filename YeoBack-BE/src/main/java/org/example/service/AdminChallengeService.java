package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.ChallengeDto;
import org.example.entity.Challenge;
import org.example.entity.ChallengeRegion;
import org.example.entity.MapRegion;
import org.example.entity.MapTemplate;
import org.example.repository.ChallengeRegionRepository;
import org.example.repository.ChallengeRepository;
import org.example.repository.MapRegionRepository;
import org.example.repository.MapTemplateRepository;
import org.example.repository.UserChallengeRegionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminChallengeService {

    private final ChallengeRepository challengeRepository;
    private final ChallengeRegionRepository challengeRegionRepository;
    private final UserChallengeRegionRepository userChallengeRegionRepository;
    private final MapTemplateRepository mapTemplateRepository;
    private final MapRegionRepository mapRegionRepository;

    public List<ChallengeDto.AdminResponse> getChallenges() {
        return challengeRepository.findAllByOrderByChallengeIdDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ChallengeDto.AdminResponse getChallenge(Long challengeId) {
        return toResponse(findChallenge(challengeId));
    }

    @Transactional
    public ChallengeDto.AdminResponse createChallenge(
            ChallengeDto.CreateRequest request
    ) {
        validateTargetCount(request.getTargetCount());

        List<ChallengeDto.RegionRequest> regionRequests =
                request.getRegions() == null
                        ? List.of()
                        : request.getRegions();

        validateRegions(regionRequests);

        MapTemplate mapTemplate = resolveTemplate(request.getMapTemplateId());
        validateTemplateRegions(mapTemplate, regionRequests.stream()
                .map(ChallengeDto.RegionRequest::getRegionCode).toList());

        if (!regionRequests.isEmpty()
                && request.getTargetCount() != regionRequests.size()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "목표 수와 등록 지역 수가 일치해야 합니다."
            );
        }

        Challenge challenge = Challenge.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .challengeType(request.getChallengeType())
                .targetCount(request.getTargetCount())
                .badgeImageUrl(request.getBadgeImageUrl())
                .coverImageUrl(request.getCoverImageUrl())
                .active(false)
                .mapTemplate(mapTemplate)
                .build();

        challengeRepository.save(challenge);

        int order = 1;

        for (ChallengeDto.RegionRequest regionRequest : regionRequests) {
            ChallengeRegion region = ChallengeRegion.builder()
                    .challenge(challenge)
                    .regionCode(regionRequest.getRegionCode().trim())
                    .regionName(regionRequest.getRegionName().trim())
                    .displayOrder(
                            regionRequest.getDisplayOrder() == null
                                    ? order
                                    : regionRequest.getDisplayOrder()
                    )
                    .build();

            challengeRegionRepository.save(region);
            order++;
        }

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeDto.AdminResponse updateChallenge(
            Long challengeId,
            ChallengeDto.UpdateRequest request
    ) {
        Challenge challenge = findChallenge(challengeId);

        validateTargetCount(request.getTargetCount());

        long regionCount = challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(
                        challengeId
                )
                .size();

        if (challenge.isActive()
                && regionCount != request.getTargetCount()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "활성 챌린지는 목표 수와 등록 지역 수가 일치해야 합니다."
            );
        }

        MapTemplate mapTemplate = resolveTemplate(request.getMapTemplateId());
        validateTemplateRegions(mapTemplate, challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(challengeId)
                .stream().map(ChallengeRegion::getRegionCode).toList());

        challenge.update(
                request.getTitle(),
                request.getDescription(),
                request.getChallengeType(),
                request.getTargetCount(),
                request.getBadgeImageUrl(),
                request.getCoverImageUrl()
        );

        challenge.updateMapTemplate(mapTemplate);

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeDto.AdminResponse updateActive(
            Long challengeId,
            ChallengeDto.ActiveRequest request
    ) {
        Challenge challenge = findChallenge(challengeId);

        if (Boolean.TRUE.equals(request.getActive())) {
            long regionCount = challengeRegionRepository
                    .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(
                            challengeId
                    )
                    .size();

            if (regionCount != challenge.getTargetCount()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "활성화하려면 목표 수와 등록 지역 수가 일치해야 합니다."
                );
            }
        }

        challenge.updateActive(request.getActive());

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeDto.AdminResponse addRegion(
            Long challengeId,
            ChallengeDto.RegionRequest request
    ) {
        Challenge challenge = findChallenge(challengeId);

        if (challenge.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "활성 챌린지에는 지역을 추가할 수 없습니다."
            );
        }

        String regionCode = request.getRegionCode().trim();
        validateTemplateRegions(challenge.getMapTemplate(), List.of(regionCode));

        if (challengeRegionRepository
                .existsByChallenge_ChallengeIdAndRegionCode(
                        challengeId, regionCode
                )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 등록된 지역 코드입니다."
            );
        }

        int currentCount = challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(
                        challengeId
                )
                .size();

        if (currentCount >= challenge.getTargetCount()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "목표 지역 수를 초과할 수 없습니다."
            );
        }

        ChallengeRegion region = ChallengeRegion.builder()
                .challenge(challenge)
                .regionCode(regionCode)
                .regionName(request.getRegionName().trim())
                .displayOrder(
                        request.getDisplayOrder() == null
                                ? currentCount + 1
                                : request.getDisplayOrder()
                )
                .build();

        challengeRegionRepository.save(region);

        return toResponse(challenge);
    }

    @Transactional
    public ChallengeDto.AdminResponse updateRegion(
            Long challengeId,
            Long regionId,
            ChallengeDto.RegionRequest request
    ) {
        Challenge challenge = findChallenge(challengeId);
        ChallengeRegion region = findRegion(challengeId, regionId);

        if (challenge.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "활성 챌린지의 지역은 수정할 수 없습니다."
            );
        }

        if (!region.getRegionCode().equals(request.getRegionCode().trim())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지역 코드는 변경할 수 없습니다."
            );
        }

        validateTemplateRegions(challenge.getMapTemplate(), List.of(region.getRegionCode()));

        region.update(
                request.getRegionName().trim(),
                request.getDisplayOrder()
        );

        return toResponse(challenge);
    }

    @Transactional
    public void deleteRegion(Long challengeId, Long regionId) {
        Challenge challenge = findChallenge(challengeId);
        ChallengeRegion region = findRegion(challengeId, regionId);

        if (challenge.isActive()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "활성 챌린지의 지역은 삭제할 수 없습니다."
            );
        }

        if (userChallengeRegionRepository
                .existsByChallengeRegion_RegionId(regionId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 사용자가 공개한 지역은 삭제할 수 없습니다."
            );
        }

        challengeRegionRepository.delete(region);
    }

    private MapTemplate resolveTemplate(Long templateId) {
        if (templateId == null) {
            return null;
        }
        return mapTemplateRepository.findById(templateId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "지도 템플릿을 찾을 수 없습니다."
                ));
    }

    private void validateTemplateRegions(MapTemplate template, List<String> codes) {
        if (template == null || codes.isEmpty()) {
            return;
        }
        Set<String> allowed = new HashSet<>();
        for (MapRegion region : mapRegionRepository
                .findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(
                        template.getMapTemplateId())) {
            allowed.add(region.getRegionCode());
        }
        for (String code : codes) {
            if (!allowed.contains(code.trim())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "지도 템플릿에 없는 지역 코드입니다: " + code
                );
            }
        }
    }

    private Challenge findChallenge(Long challengeId) {
        return challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "챌린지를 찾을 수 없습니다."
                ));
    }

    private ChallengeRegion findRegion(
            Long challengeId,
            Long regionId
    ) {
        ChallengeRegion region = challengeRegionRepository
                .findById(regionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "지역을 찾을 수 없습니다."
                ));

        if (!region.getChallenge()
                .getChallengeId().equals(challengeId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "해당 챌린지의 지역이 아닙니다."
            );
        }

        return region;
    }

    private void validateTargetCount(Integer targetCount) {
        if (targetCount == null || targetCount < 1) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "목표 수는 1 이상이어야 합니다."
            );
        }
    }

    private void validateRegions(
            List<ChallengeDto.RegionRequest> regions
    ) {
        Set<String> codes = new HashSet<>();

        for (ChallengeDto.RegionRequest region : regions) {
            if (region == null
                    || region.getRegionCode() == null
                    || region.getRegionCode().isBlank()
                    || region.getRegionName() == null
                    || region.getRegionName().isBlank()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "지역 코드와 이름은 필수입니다."
                );
            }

            String code = region.getRegionCode().trim();

            if (!codes.add(code)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "중복된 지역 코드가 있습니다."
                );
            }
        }
    }

    private ChallengeDto.AdminResponse toResponse(
            Challenge challenge
    ) {
        List<ChallengeRegion> regions = challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(
                        challenge.getChallengeId()
                );

        List<ChallengeDto.AdminRegionResponse> regionResponses =
                regions.stream()
                        .map(region ->
                                ChallengeDto.AdminRegionResponse.builder()
                                        .regionId(region.getRegionId())
                                        .regionCode(region.getRegionCode())
                                        .regionName(region.getRegionName())
                                        .displayOrder(region.getDisplayOrder())
                                        .build()
                        )
                        .toList();

        return ChallengeDto.AdminResponse.builder()
                .challengeId(challenge.getChallengeId())
                .title(challenge.getTitle())
                .description(challenge.getDescription())
                .challengeType(challenge.getChallengeType())
                .targetCount(challenge.getTargetCount())
                .badgeImageUrl(challenge.getBadgeImageUrl())
                .coverImageUrl(challenge.getCoverImageUrl())
                .mapTemplateId(challenge.getMapTemplate() == null
                        ? null : challenge.getMapTemplate().getMapTemplateId())
                .active(challenge.isActive())
                .regionCount(regions.size())
                .regions(regionResponses)
                .build();
    }
}
