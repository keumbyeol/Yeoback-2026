
package org.example;

import lombok.RequiredArgsConstructor;
import org.example.service.PlannerRegionService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PlannerRegionInitializer implements CommandLineRunner {

    private final PlannerRegionService plannerRegionService;

    @Override
    public void run(String... args) {
        plannerRegionService.refreshAllRegions();
        System.out.println("기존 플래너 지역 갱신 완료");
    }
}
