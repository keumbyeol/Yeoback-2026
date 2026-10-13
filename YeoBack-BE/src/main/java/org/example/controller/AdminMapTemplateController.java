package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.MapTemplateDto;
import org.example.service.AdminMapTemplateService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/admin/map-templates")
public class AdminMapTemplateController {

    private final AdminMapTemplateService adminMapTemplateService;

    @GetMapping
    public List<MapTemplateDto.ListResponse> getTemplates() {
        return adminMapTemplateService.getTemplates();
    }

    @GetMapping("/{templateId}")
    public MapTemplateDto.DetailResponse getTemplate(
            @PathVariable Long templateId
    ) {
        return adminMapTemplateService.getTemplate(templateId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MapTemplateDto.DetailResponse createTemplate(
            @RequestBody MapTemplateDto.CreateRequest request
    ) {
        return adminMapTemplateService.createTemplate(request);
    }

    @PutMapping("/{templateId}")
    public MapTemplateDto.DetailResponse updateTemplate(
            @PathVariable Long templateId,
            @RequestBody MapTemplateDto.UpdateRequest request
    ) {
        return adminMapTemplateService.updateTemplate(
                templateId,
                request
        );
    }

    @PostMapping("/{templateId}/regions")
    @ResponseStatus(HttpStatus.CREATED)
    public MapTemplateDto.DetailResponse addRegion(
            @PathVariable Long templateId,
            @RequestBody MapTemplateDto.RegionRequest request
    ) {
        return adminMapTemplateService.addRegion(
                templateId,
                request
        );
    }

    @PutMapping("/{templateId}/regions/{regionId}")
    public MapTemplateDto.DetailResponse updateRegion(
            @PathVariable Long templateId,
            @PathVariable Long regionId,
            @RequestBody MapTemplateDto.RegionRequest request
    ) {
        return adminMapTemplateService.updateRegion(
                templateId,
                regionId,
                request
        );
    }

    @DeleteMapping("/{templateId}/regions/{regionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRegion(
            @PathVariable Long templateId,
            @PathVariable Long regionId
    ) {
        adminMapTemplateService.deleteRegion(
                templateId,
                regionId
        );
    }
}