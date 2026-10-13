
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminTravelContentDto;
import org.example.service.AdminTravelContentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/travel-contents")
@RequiredArgsConstructor
public class AdminTravelContentController {

    private final AdminTravelContentService adminTravelContentService;

    @GetMapping
    public ResponseEntity<AdminTravelContentDto.PageResponse> getContents(
            @RequestParam(defaultValue = "all") String type,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.getContents(
                        type, keyword, page, size
                )
        );
    }

    @GetMapping("/{type}/{id}")
    public ResponseEntity<AdminTravelContentDto.DetailResponse> getDetail(
            @PathVariable String type,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.getDetail(type, id)
        );
    }

    @PatchMapping("/{type}/{id}")
    public ResponseEntity<AdminTravelContentDto.DetailResponse> updateContent(
            @PathVariable String type,
            @PathVariable Long id,
            @RequestBody AdminTravelContentDto.UpdateRequest request
    ) {
        return ResponseEntity.ok(
                adminTravelContentService.updateContent(
                        type, id, request
                )
        );
    }

    @DeleteMapping("/{type}/{id}")
    public ResponseEntity<Void> deleteContent(
            @PathVariable String type,
            @PathVariable Long id
    ) {
        adminTravelContentService.deleteContent(type, id);
        return ResponseEntity.noContent().build();
    }
}
