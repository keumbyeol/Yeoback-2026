
package org.example.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

public class AdminDashboardDto {

    @Getter
    @Builder
    @AllArgsConstructor
    public static class Response {

        private long totalUsers;

        private long totalPlanners;

        private long totalPlaces;

        private long totalRestaurants;

        private long totalAccommodations;

        private long totalChallenges;

        private long activeChallenges;
    }
}
