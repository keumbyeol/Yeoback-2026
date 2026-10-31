
package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

public class PlannerShareDto {

    @Getter
    @AllArgsConstructor
    public static class ShareResponse {
        private String shareToken;
        private String sharePath;
    }

    @Getter
    @AllArgsConstructor
    public static class PreviewResponse {
        private String title;
        private LocalDate startDate;
        private LocalDate endDate;
        private String ownerNickname;
        private Long totalBudget;
        private String coverImageUrl;
        private String region;
        private List<String> themes;
        private String companionType;
        private List<PlannerDto.DetailResponse> details;
        private boolean readOnly;
    }
}
