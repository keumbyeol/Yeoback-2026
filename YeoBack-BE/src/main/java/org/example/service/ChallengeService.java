package org.example.service;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.example.dto.ChallengeDto;
import org.example.entity.*;
import org.example.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ChallengeService {

    private final ChallengeRepository challengeRepository;
    private final MapRegionRepository mapRegionRepository;
    private final ChallengeRegionRepository challengeRegionRepository;
    private final UserChallengeRepository userChallengeRepository;
    private final UserChallengeRegionRepository userChallengeRegionRepository;
    private final PlannerRepository plannerRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;
    private final ChallengeItemRepository challengeItemRepository;
    private final ChallengeSubmissionRepository challengeSubmissionRepository;

    private static final Map<String, String> PROVINCE_CODES = createProvinceCodes();
    private static final Set<String> SEOUL_DISTRICTS = Set.of(
            "강남구", "강동구", "강북구", "강서구", "관악구", "광진구", "구로구", "금천구",
            "노원구", "도봉구", "동대문구", "동작구", "마포구", "서대문구", "서초구",
            "성동구", "성북구", "송파구", "양천구", "영등포구", "용산구", "은평구",
            "종로구", "중구", "중랑구"
    );

    public List<ChallengeDto.SummaryResponse> getChallenges(String email) {
        User user = getUser(email);
        List<Planner> planners = getCompletedPlanners(user.getUserId());
        return challengeRepository.findByActiveTrueOrderByChallengeIdAsc()
                .stream()
                .map(challenge -> toSummary(challenge, calculateProgress(user, challenge, planners)))
                .toList();
    }

    public ChallengeDto.DetailResponse getChallenge(String email, Long challengeId) {
        User user = getUser(email);
        Challenge challenge = getActiveChallenge(challengeId);
        List<Planner> planners = getCompletedPlanners(user.getUserId());
        Progress progress = calculateProgress(user, challenge, planners);

        return ChallengeDto.DetailResponse.builder()
                .challengeId(challenge.getChallengeId())
                .title(challenge.getTitle())
                .description(challenge.getDescription())
                .challengeType(challenge.getChallengeType())
                .targetCount(challenge.getTargetCount())
                .badgeImageUrl(challenge.getBadgeImageUrl())
                .coverImageUrl(challenge.getCoverImageUrl())
                .revealedCount(progress.revealedCount)
                .revealableCount(progress.revealableCount)
                .progressPercent(progress.progressPercent)
                .completed(progress.completed)
                .completedAt(progress.completedAt)
                .regions(progress.regions)
                .items(isPhoto(challenge) ? getItemResponses(user, challenge) : List.of())
                .mapTemplate(toMapTemplate(challenge.getMapTemplate()))
                .build();
    }

    @Transactional
    public ChallengeDto.RevealResponse revealRegion(String email, Long challengeId, Long regionId) {
        User user = getUser(email);
        Challenge challenge = getActiveChallenge(challengeId);
        if (isPhoto(challenge)) throw new ResponseStatusException(BAD_REQUEST, "사진 인증형 챌린지는 지역 공개를 지원하지 않습니다.");
        ChallengeRegion region = challengeRegionRepository.findById(regionId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "챌린지 지역을 찾을 수 없습니다."));

        if (!region.getChallenge().getChallengeId().equals(challengeId)) {
            throw new ResponseStatusException(BAD_REQUEST, "해당 챌린지의 지역이 아닙니다.");
        }

        List<Planner> planners = getCompletedPlanners(user.getUserId());
        List<ChallengeRegion> regions = challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(challengeId);
        Set<String> visited = getVisitedRegions(challenge, planners, regions);

        if (!visited.contains(normalize(region.getRegionCode()))) {
            throw new ResponseStatusException(BAD_REQUEST, "아직 방문 조건을 충족하지 않은 지역입니다.");
        }

        boolean alreadyRevealed = userChallengeRegionRepository
                .existsByUser_UserIdAndChallengeRegion_RegionId(user.getUserId(), regionId);

        if (!alreadyRevealed) {
            userChallengeRegionRepository.saveAndFlush(
                    UserChallengeRegion.builder().user(user).challengeRegion(region).build()
            );
        }

        long revealedCount = userChallengeRegionRepository
                .countByUser_UserIdAndChallengeRegion_Challenge_ChallengeId(user.getUserId(), challengeId);
        int targetCount = challenge.getTargetCount();
        if (targetCount <= 0) {
            throw new ResponseStatusException(BAD_REQUEST, "챌린지 목표 수가 올바르지 않습니다.");
        }

        boolean completed = revealedCount >= targetCount;
        LocalDateTime completedAt = null;
        if (completed) {
            UserChallenge userChallenge = userChallengeRepository
                    .findByUser_UserIdAndChallenge_ChallengeId(user.getUserId(), challengeId)
                    .orElseGet(() -> userChallengeRepository.save(
                            UserChallenge.builder().user(user).challenge(challenge).build()
                    ));
            userChallenge.complete();
            completedAt = userChallenge.getCompletedAt();
        }

        UserChallengeRegion revealedRegion = userChallengeRegionRepository
                .findByUser_UserIdAndChallengeRegion_Challenge_ChallengeId(user.getUserId(), challengeId)
                .stream()
                .filter(item -> item.getChallengeRegion().getRegionId().equals(regionId))
                .findFirst()
                .orElseThrow();

        return ChallengeDto.RevealResponse.builder()
                .challengeId(challengeId)
                .regionId(regionId)
                .regionCode(region.getRegionCode())
                .regionName(region.getRegionName())
                .revealedAt(revealedRegion.getRevealedAt())
                .revealedCount(revealedCount)
                .progressPercent(percent(revealedCount, targetCount))
                .completed(completed)
                .completedAt(completedAt)
                .build();
    }

    private boolean isPhoto(Challenge challenge) { return "PHOTO_CHECKLIST".equalsIgnoreCase(challenge.getChallengeType()); }

    private List<ChallengeDto.ItemResponse> getItemResponses(User user, Challenge challenge) {
        List<ChallengeSubmission> submissions = challengeSubmissionRepository
                .findByUser_UserIdAndChallenge_ChallengeIdOrderBySubmittedAtDesc(user.getUserId(), challenge.getChallengeId());
        Map<Long, ChallengeSubmission> latest = new HashMap<>();
        for (ChallengeSubmission sub : submissions) {
            ChallengeSubmission previous = latest.get(sub.getItem().getItemId());
            if (previous == null || (!"APPROVED".equals(previous.getStatus()) && "APPROVED".equals(sub.getStatus()))) {
                latest.put(sub.getItem().getItemId(), sub);
            }
        }
        return challengeItemRepository.findByChallenge_ChallengeIdOrderByDisplayOrderAscItemIdAsc(challenge.getChallengeId())
                .stream().map(item -> {
                    ChallengeSubmission sub = latest.get(item.getItemId());
                    return ChallengeDto.ItemResponse.builder()
                            .itemId(item.getItemId()).itemCode(item.getItemCode()).itemName(item.getItemName())
                            .description(item.getDescription()).imageUrl(item.getImageUrl())
                            .verificationGuide(item.getVerificationGuide()).displayOrder(item.getDisplayOrder())
                            .status(sub == null ? "NOT_SUBMITTED" : sub.getStatus())
                            .submissionId(sub == null ? null : sub.getSubmissionId())
                            .submittedImageUrl(sub == null ? null : sub.getImageUrl())
                            .rejectionReason(sub == null ? null : sub.getRejectionReason())
                            .submittedAt(sub == null ? null : sub.getSubmittedAt())
                            .reviewedAt(sub == null ? null : sub.getReviewedAt()).build();
                }).toList();
    }

    private Progress calculatePhotoProgress(User user, Challenge challenge) {
        List<ChallengeSubmission> subs = challengeSubmissionRepository
                .findByUser_UserIdAndChallenge_ChallengeIdOrderBySubmittedAtDesc(user.getUserId(), challenge.getChallengeId());
        Set<Long> approved = new HashSet<>();
        for (ChallengeSubmission sub : subs) if ("APPROVED".equals(sub.getStatus())) approved.add(sub.getItem().getItemId());
        long count = approved.size();
        LocalDateTime completedAt = userChallengeRepository
                .findByUser_UserIdAndChallenge_ChallengeId(user.getUserId(), challenge.getChallengeId())
                .map(UserChallenge::getCompletedAt).orElse(null);
        return new Progress(count, 0, percent(count, challenge.getTargetCount()),
                completedAt != null, completedAt, List.of());
    }

    @Transactional
    public ChallengeDto.SubmissionResponse submitPhoto(String email, Long challengeId, Long itemId, String imageUrl) {
        User user = getUser(email);
        Challenge challenge = getActiveChallenge(challengeId);
        if (!isPhoto(challenge)) throw new ResponseStatusException(BAD_REQUEST, "사진 인증형 챌린지가 아닙니다.");
        if (imageUrl == null || imageUrl.isBlank() || imageUrl.length() > 1000)
            throw new ResponseStatusException(BAD_REQUEST, "사진 URL이 올바르지 않습니다.");
        ChallengeItem item = challengeItemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "챌린지 항목이 없습니다."));
        if (!item.getChallenge().getChallengeId().equals(challengeId))
            throw new ResponseStatusException(BAD_REQUEST, "해당 챌린지의 항목이 아닙니다.");
        List<ChallengeSubmission> previous = challengeSubmissionRepository
                .findByUser_UserIdAndChallenge_ChallengeIdOrderBySubmittedAtDesc(user.getUserId(), challengeId);
        for (ChallengeSubmission sub : previous) if (sub.getItem().getItemId().equals(itemId)
                && ("APPROVED".equals(sub.getStatus()) || "PENDING".equals(sub.getStatus())))
            throw new ResponseStatusException(CONFLICT, "이미 승인되었거나 심사 중인 항목입니다.");
        ChallengeSubmission saved = challengeSubmissionRepository.save(ChallengeSubmission.builder()
                .user(user).challenge(challenge).item(item).imageUrl(imageUrl.trim()).status("PENDING").build());
        return toSubmission(saved);
    }

    public List<ChallengeDto.SubmissionResponse> getMySubmissions(String email, Long challengeId) {
        User user = getUser(email);
        getActiveChallenge(challengeId);
        return challengeSubmissionRepository.findByUser_UserIdAndChallenge_ChallengeIdOrderBySubmittedAtDesc(user.getUserId(),challengeId)
                .stream().map(this::toSubmission).toList();
    }

    private ChallengeDto.SubmissionResponse toSubmission(ChallengeSubmission s) {
        return ChallengeDto.SubmissionResponse.builder().submissionId(s.getSubmissionId())
                .challengeId(s.getChallenge().getChallengeId()).itemId(s.getItem().getItemId())
                .userId(s.getUser().getUserId()).itemName(s.getItem().getItemName())
                .imageUrl(s.getImageUrl()).status(s.getStatus()).rejectionReason(s.getRejectionReason())
                .submittedAt(s.getSubmittedAt()).reviewedAt(s.getReviewedAt()).build();
    }

    private Progress calculateProgress(User user, Challenge challenge, List<Planner> planners) {
        if (isPhoto(challenge)) return calculatePhotoProgress(user, challenge);
        Long challengeId = challenge.getChallengeId();
        List<ChallengeRegion> regions = challengeRegionRepository
                .findByChallenge_ChallengeIdOrderByDisplayOrderAsc(challengeId);

        List<UserChallengeRegion> revealedRegions = userChallengeRegionRepository
                .findByUser_UserIdAndChallengeRegion_Challenge_ChallengeId(user.getUserId(), challengeId);
        Set<Long> revealedIds = revealedRegions.stream()
                .map(item -> item.getChallengeRegion().getRegionId())
                .collect(Collectors.toSet());
        Map<Long, LocalDateTime> revealedDates = revealedRegions.stream()
                .collect(Collectors.toMap(
                        item -> item.getChallengeRegion().getRegionId(),
                        UserChallengeRegion::getRevealedAt,
                        (first, second) -> first
                ));

        Set<String> visited = getVisitedRegions(challenge, planners, regions);
        long revealableCount = 0;
        List<ChallengeDto.RegionResponse> responses = new ArrayList<>();

        for (ChallengeRegion region : regions) {
            boolean revealed = revealedIds.contains(region.getRegionId());
            boolean eligible = visited.contains(normalize(region.getRegionCode()));
            ChallengeDto.RegionStatus status;
            if (revealed) {
                status = ChallengeDto.RegionStatus.REVEALED;
            } else if (eligible) {
                status = ChallengeDto.RegionStatus.REVEALABLE;
                revealableCount++;
            } else {
                status = ChallengeDto.RegionStatus.LOCKED;
            }

            responses.add(ChallengeDto.RegionResponse.builder()
                    .regionId(region.getRegionId())
                    .regionCode(region.getRegionCode())
                    .regionName(region.getRegionName())
                    .displayOrder(region.getDisplayOrder())
                    .status(status)
                    .revealedAt(revealedDates.get(region.getRegionId()))
                    .build());
        }

        LocalDateTime completedAt = userChallengeRepository
                .findByUser_UserIdAndChallenge_ChallengeId(user.getUserId(), challengeId)
                .map(UserChallenge::getCompletedAt)
                .orElse(null);
        long revealedCount = revealedIds.size();
        return new Progress(revealedCount, revealableCount,
                percent(revealedCount, challenge.getTargetCount()),
                completedAt != null, completedAt, responses);
    }

    private Set<String> getVisitedRegions(
            Challenge challenge, List<Planner> planners, List<ChallengeRegion> regions
    ) {
        String type = normalize(challenge.getChallengeType());
        if (!"NATIONWIDE".equals(type) && !"SEOUL".equals(type)) {
            return Collections.emptySet();
        }

        Set<String> visited = new HashSet<>();
        for (Planner planner : planners) {
            String plannerProvince = normalizeProvince(planner.getRegion());
            if ("NATIONWIDE".equals(type) && plannerProvince != null) {
                for (ChallengeRegion region : regions) {
                    if (normalize(region.getRegionCode()).equals(plannerProvince)) {
                        visited.add(normalize(region.getRegionCode()));
                    }
                }
            }

            List<TravelDetail> details = entityManager.createQuery(
                            "SELECT d FROM TravelDetail d WHERE d.planner.plannerId = :plannerId",
                            TravelDetail.class)
                    .setParameter("plannerId", planner.getPlannerId())
                    .getResultList();

            for (TravelDetail detail : details) {
                String address = getPlaceAddress(detail);
                if (address == null || address.isBlank()) {
                    address = detail.getCustomLocation();
                }
                AddressRegion parsed = parseAddress(address);
                if (parsed == null) {
                    continue;
                }
                if ("SEOUL".equals(type) && !"SEOUL".equals(parsed.provinceCode)) {
                    continue;
                }

                for (ChallengeRegion region : regions) {
                    if (matchesRegion(region, parsed, regions, type)) {
                        visited.add(normalize(region.getRegionCode()));
                    }
                }
            }
        }
        return visited;
    }

    // region_code는 CSV 기준 METRO_11~29 또는 SIGUNGU_31xxx~39xxx 형식이다.
    private boolean matchesRegion(
            ChallengeRegion region, AddressRegion address,
            List<ChallengeRegion> allRegions, String challengeType
    ) {
        String code = normalize(region.getRegionCode());
        String name = clean(region.getRegionName());
        if (name.isEmpty()) return false;

        if ("SEOUL".equals(challengeType)) {
            return "SEOUL".equals(address.provinceCode)
                    && address.district != null
                    && name.equals(address.district);
        }

        if (code.startsWith("METRO_")) {
            String metroProvince = switch (code) {
                case "METRO_11" -> "SEOUL";
                case "METRO_21" -> "BUSAN";
                case "METRO_22" -> "DAEGU";
                case "METRO_23" -> "INCHEON";
                case "METRO_24" -> "GWANGJU";
                case "METRO_25" -> "DAEJEON";
                case "METRO_26" -> "ULSAN";
                case "METRO_29" -> "SEJONG";
                default -> null;
            };
            return metroProvince != null && metroProvince.equals(address.provinceCode);
        }

        if (!code.startsWith("SIGUNGU_")) return false;
        String number = code.substring("SIGUNGU_".length());
        if (number.length() < 2) return false;
        String regionProvince = switch (number.substring(0, 2)) {
            case "31" -> "GYEONGGI";
            case "32" -> "GANGWON";
            case "33" -> "CHUNGBUK";
            case "34" -> "CHUNGNAM";
            case "35" -> "JEONBUK";
            case "36" -> "JEONNAM";
            case "37" -> "GYEONGBUK";
            case "38" -> "GYEONGNAM";
            case "39" -> "JEJU";
            default -> null;
        };
        return regionProvince != null
                && regionProvince.equals(address.provinceCode)
                && name.equals(address.district);
    }

    private String getPlaceAddress(TravelDetail detail) {
        if (detail.getPlaceId() == null || detail.getPlaceType() == null) {
            return null;
        }
        String type = normalize(detail.getPlaceType());
        Long id = detail.getPlaceId();
        return switch (type) {
            case "PLACE", "12", "14", "15", "25", "28" -> {
                Place place = entityManager.find(Place.class, id);
                yield place == null ? null : place.getAddress();
            }
            case "RESTAURANT", "39" -> {
                Restaurant restaurant = entityManager.find(Restaurant.class, id);
                yield restaurant == null ? null : restaurant.getAddress();
            }
            case "ACCOMMODATION", "32" -> {
                Accommodation accommodation = entityManager.find(Accommodation.class, id);
                yield accommodation == null ? null : accommodation.getAddress();
            }
            default -> null;
        };
    }

    private AddressRegion parseAddress(String value) {
        if (value == null || value.isBlank()) return null;
        String[] parts = value.trim().replace(',', ' ').split("\\s+");
        String province = normalizeProvince(parts[0]);
        if (province == null) return null;
        String district = null;
        if (parts.length >= 2) {
            String second = parts[1];
            if (second.endsWith("시") || second.endsWith("군") || second.endsWith("구")) {
                district = second;
            }
        }
        return new AddressRegion(province, district);
    }

    private String normalizeProvince(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        String first = value.trim().split("\\s+")[0];
        return PROVINCE_CODES.get(first);
    }

    private static Map<String, String> createProvinceCodes() {
        Map<String, String> map = new HashMap<>();
        registerProvince(map, "SEOUL", "서울", "서울특별시");
        registerProvince(map, "BUSAN", "부산", "부산광역시");
        registerProvince(map, "DAEGU", "대구", "대구광역시");
        registerProvince(map, "INCHEON", "인천", "인천광역시");
        registerProvince(map, "GWANGJU", "광주", "광주광역시");
        registerProvince(map, "DAEJEON", "대전", "대전광역시");
        registerProvince(map, "ULSAN", "울산", "울산광역시");
        registerProvince(map, "SEJONG", "세종", "세종특별자치시");
        registerProvince(map, "GYEONGGI", "경기", "경기도");
        registerProvince(map, "GANGWON", "강원", "강원도", "강원특별자치도");
        registerProvince(map, "CHUNGBUK", "충북", "충청북도");
        registerProvince(map, "CHUNGNAM", "충남", "충청남도");
        registerProvince(map, "JEONBUK", "전북", "전라북도", "전북특별자치도");
        registerProvince(map, "JEONNAM", "전남", "전라남도");
        registerProvince(map, "GYEONGBUK", "경북", "경상북도");
        registerProvince(map, "GYEONGNAM", "경남", "경상남도");
        registerProvince(map, "JEJU", "제주", "제주도", "제주특별자치도");
        return Collections.unmodifiableMap(map);
    }

    private static void registerProvince(Map<String, String> map, String code, String... names) {
        for (String name : names) {
            map.put(name, code);
        }
    }

    private String provinceDisplayName(String code) {
        return switch (code) {
            case "SEOUL" -> "서울";
            case "BUSAN" -> "부산";
            case "DAEGU" -> "대구";
            case "INCHEON" -> "인천";
            case "GWANGJU" -> "광주";
            case "DAEJEON" -> "대전";
            case "ULSAN" -> "울산";
            case "SEJONG" -> "세종";
            case "GYEONGGI" -> "경기";
            case "GANGWON" -> "강원";
            case "CHUNGBUK" -> "충북";
            case "CHUNGNAM" -> "충남";
            case "JEONBUK" -> "전북";
            case "JEONNAM" -> "전남";
            case "GYEONGBUK" -> "경북";
            case "GYEONGNAM" -> "경남";
            case "JEJU" -> "제주";
            default -> "";
        };
    }

    private String clean(String value) {
        return value == null ? "" : value.trim().replaceAll("\\s+", " ");
    }

    private String normalize(String value) {
        return value == null ? "" : value.trim().toUpperCase(Locale.ROOT);
    }

    private double percent(long count, int target) {
        if (target <= 0) {
            return 0;
        }
        return Math.round(Math.min(100.0, count * 100.0 / target) * 10.0) / 10.0;
    }

    private List<Planner> getCompletedPlanners(Long userId) {
        return plannerRepository.findCompletedPlannersByUserId(userId, LocalDate.now());
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(UNAUTHORIZED, "사용자를 찾을 수 없습니다."));
    }

    private Challenge getActiveChallenge(Long challengeId) {
        Challenge challenge = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "챌린지를 찾을 수 없습니다."));
        if (!challenge.isActive()) {
            throw new ResponseStatusException(NOT_FOUND, "비활성화된 챌린지입니다.");
        }
        return challenge;
    }

    private ChallengeDto.SummaryResponse toSummary(Challenge challenge, Progress progress) {
        return ChallengeDto.SummaryResponse.builder()
                .challengeId(challenge.getChallengeId())
                .title(challenge.getTitle())
                .description(challenge.getDescription())
                .challengeType(challenge.getChallengeType())
                .targetCount(challenge.getTargetCount())
                .badgeImageUrl(challenge.getBadgeImageUrl())
                .coverImageUrl(challenge.getCoverImageUrl())
                .revealedCount(progress.revealedCount)
                .revealableCount(progress.revealableCount)
                .progressPercent(progress.progressPercent)
                .completed(progress.completed)
                .completedAt(progress.completedAt)
                .build();
    }

    private ChallengeDto.MapTemplateResponse toMapTemplate(MapTemplate template) {
        if (template == null) {
            return null;
        }
        List<ChallengeDto.MapRegionResponse> regions = mapRegionRepository
                .findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(template.getMapTemplateId())
                .stream()
                .map(region -> ChallengeDto.MapRegionResponse.builder()
                        .mapRegionId(region.getMapRegionId())
                        .regionCode(region.getRegionCode())
                        .regionName(region.getRegionName())
                        .svgPath(region.getSvgPath())
                        .illustrationImageUrl(region.getIllustrationImageUrl())
                        .fillColor(region.getFillColor())
                        .displayOrder(region.getDisplayOrder())
                        .build())
                .toList();
        return ChallengeDto.MapTemplateResponse.builder()
                .mapTemplateId(template.getMapTemplateId())
                .name(template.getName())
                .backgroundImageUrl(template.getBackgroundImageUrl())
                .viewBox(template.getViewBox())
                .regions(regions)
                .build();
    }

    private static class AddressRegion {
        final String provinceCode;
        final String district;

        AddressRegion(String provinceCode, String district) {
            this.provinceCode = provinceCode;
            this.district = district;
        }
    }

    private static class Progress {
        final long revealedCount;
        final long revealableCount;
        final double progressPercent;
        final boolean completed;
        final LocalDateTime completedAt;
        final List<ChallengeDto.RegionResponse> regions;

        Progress(long revealedCount, long revealableCount, double progressPercent,
                 boolean completed, LocalDateTime completedAt,
                 List<ChallengeDto.RegionResponse> regions) {
            this.revealedCount = revealedCount;
            this.revealableCount = revealableCount;
            this.progressPercent = progressPercent;
            this.completed = completed;
            this.completedAt = completedAt;
            this.regions = regions;
        }
    }
}

