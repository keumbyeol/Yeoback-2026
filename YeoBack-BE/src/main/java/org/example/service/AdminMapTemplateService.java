package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.MapTemplateDto;
import org.example.entity.MapRegion;
import org.example.entity.MapTemplate;
import org.example.repository.MapRegionRepository;
import org.example.repository.MapTemplateRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminMapTemplateService {

    private final MapTemplateRepository mapTemplateRepository;
    private final MapRegionRepository mapRegionRepository;

    public List<MapTemplateDto.ListResponse> getTemplates() {
        return mapTemplateRepository
                .findAllByOrderByMapTemplateIdDesc()
                .stream()
                .map(this::toListResponse)
                .toList();
    }

    public MapTemplateDto.DetailResponse getTemplate(Long templateId) {
        return toDetailResponse(findTemplate(templateId));
    }

    @Transactional
    public MapTemplateDto.DetailResponse createTemplate(
            MapTemplateDto.CreateRequest request
    ) {
        validateTemplate(request.getName(), request.getViewBox());

        MapTemplate template = MapTemplate.builder()
                .name(request.getName().trim())
                .description(request.getDescription())
                .backgroundImageUrl(request.getBackgroundImageUrl())
                .viewBox(normalizeViewBox(request.getViewBox()))
                .build();

        mapTemplateRepository.save(template);

        return toDetailResponse(template);
    }

    @Transactional
    public MapTemplateDto.DetailResponse updateTemplate(
            Long templateId,
            MapTemplateDto.UpdateRequest request
    ) {
        MapTemplate template = findTemplate(templateId);

        validateTemplate(request.getName(), request.getViewBox());

        template.update(
                request.getName().trim(),
                request.getDescription(),
                request.getBackgroundImageUrl(),
                normalizeViewBox(request.getViewBox())
        );

        return toDetailResponse(template);
    }

    @Transactional
    public MapTemplateDto.DetailResponse addRegion(
            Long templateId,
            MapTemplateDto.RegionRequest request
    ) {
        MapTemplate template = findTemplate(templateId);

        validateRegion(request);

        String regionCode = request.getRegionCode().trim();

        if (mapRegionRepository
                .existsByMapTemplate_MapTemplateIdAndRegionCode(
                        templateId,
                        regionCode
                )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 등록된 지역 코드입니다."
            );
        }

        List<MapRegion> existingRegions = mapRegionRepository
                .findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(
                        templateId
                );

        MapRegion region = MapRegion.builder()
                .mapTemplate(template)
                .regionCode(regionCode)
                .regionName(request.getRegionName().trim())
                .svgPath(request.getSvgPath().trim())
                .illustrationImageUrl(request.getIllustrationImageUrl())
                .fillColor(request.getFillColor())
                .displayOrder(
                        request.getDisplayOrder() == null
                                ? existingRegions.size() + 1
                                : request.getDisplayOrder()
                )
                .build();

        mapRegionRepository.saveAndFlush(region);

        return toDetailResponse(template);
    }

    @Transactional
    public MapTemplateDto.DetailResponse updateRegion(
            Long templateId,
            Long regionId,
            MapTemplateDto.RegionRequest request
    ) {
        MapTemplate template = findTemplate(templateId);
        MapRegion region = findRegion(templateId, regionId);

        validateRegion(request);

        if (!region.getRegionCode().equals(
                request.getRegionCode().trim()
        )) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지역 코드는 변경할 수 없습니다."
            );
        }

        region.update(
                request.getRegionName().trim(),
                request.getSvgPath().trim(),
                request.getIllustrationImageUrl(),
                request.getFillColor(),
                request.getDisplayOrder()
        );

        return toDetailResponse(template);
    }

    @Transactional
    public void deleteRegion(
            Long templateId,
            Long regionId
    ) {
        findTemplate(templateId);

        MapRegion region = findRegion(templateId, regionId);

        mapRegionRepository.delete(region);
    }

    private MapTemplate findTemplate(Long templateId) {
        return mapTemplateRepository.findById(templateId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "지도 템플릿을 찾을 수 없습니다."
                ));
    }

    private MapRegion findRegion(
            Long templateId,
            Long regionId
    ) {
        MapRegion region = mapRegionRepository.findById(regionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "지도 영역을 찾을 수 없습니다."
                ));

        if (!region.getMapTemplate()
                .getMapTemplateId()
                .equals(templateId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "해당 지도 템플릿의 지역이 아닙니다."
            );
        }

        return region;
    }

    private void validateTemplate(
            String name,
            String viewBox
    ) {
        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지도 템플릿 이름은 필수입니다."
            );
        }

        if (name.trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지도 템플릿 이름은 100자 이하여야 합니다."
            );
        }

        String normalized = normalizeViewBox(viewBox);

        String[] values = normalized.trim().split("\\s+");

        if (values.length != 4) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "viewBox는 x y width height 형식이어야 합니다."
            );
        }

        try {
            for (String value : values) {
                if (!Double.isFinite(Double.parseDouble(value))) {
                    throw new NumberFormatException();
                }
            }

            double width = Double.parseDouble(values[2]);
            double height = Double.parseDouble(values[3]);

            if (width <= 0 || height <= 0) {
                throw new NumberFormatException();
            }
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바른 viewBox 좌표를 입력해 주세요."
            );
        }
    }

    private String normalizeViewBox(String viewBox) {
        if (viewBox == null || viewBox.isBlank()) {
            return "0 0 1000 1000";
        }

        return viewBox.trim();
    }

    private void validateRegion(
            MapTemplateDto.RegionRequest request
    ) {
        if (request.getRegionCode() == null
                || request.getRegionCode().isBlank()
                || request.getRegionName() == null
                || request.getRegionName().isBlank()
                || request.getSvgPath() == null
                || request.getSvgPath().isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지역 코드, 이름, SVG 경로는 필수입니다."
            );
        }

        if (request.getRegionCode().trim().length() > 30
                || request.getRegionName().trim().length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "지역 코드 또는 이름의 길이가 제한을 초과했습니다."
            );
        }

        if (request.getDisplayOrder() != null
                && request.getDisplayOrder() < 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "표시 순서는 0 이상이어야 합니다."
            );
        }
    }

    private MapTemplateDto.ListResponse toListResponse(
            MapTemplate template
    ) {
        List<MapRegion> regions = mapRegionRepository
                .findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(
                        template.getMapTemplateId()
                );

        return MapTemplateDto.ListResponse.builder()
                .mapTemplateId(template.getMapTemplateId())
                .name(template.getName())
                .description(template.getDescription())
                .backgroundImageUrl(template.getBackgroundImageUrl())
                .viewBox(template.getViewBox())
                .regionCount(regions.size())
                .createdAt(template.getCreatedAt())
                .build();
    }

    private MapTemplateDto.DetailResponse toDetailResponse(
            MapTemplate template
    ) {
        List<MapRegion> regions = mapRegionRepository
                .findByMapTemplate_MapTemplateIdOrderByDisplayOrderAsc(
                        template.getMapTemplateId()
                );

        List<MapTemplateDto.RegionResponse> regionResponses =
                regions.stream()
                        .map(region ->
                                MapTemplateDto.RegionResponse.builder()
                                        .mapRegionId(region.getMapRegionId())
                                        .regionCode(region.getRegionCode())
                                        .regionName(region.getRegionName())
                                        .svgPath(region.getSvgPath())
                                        .illustrationImageUrl(
                                                region.getIllustrationImageUrl()
                                        )
                                        .fillColor(region.getFillColor())
                                        .displayOrder(region.getDisplayOrder())
                                        .build()
                        )
                        .toList();

        return MapTemplateDto.DetailResponse.builder()
                .mapTemplateId(template.getMapTemplateId())
                .name(template.getName())
                .description(template.getDescription())
                .backgroundImageUrl(template.getBackgroundImageUrl())
                .viewBox(template.getViewBox())
                .regionCount(regions.size())
                .createdAt(template.getCreatedAt())
                .regions(regionResponses)
                .build();
    }
}