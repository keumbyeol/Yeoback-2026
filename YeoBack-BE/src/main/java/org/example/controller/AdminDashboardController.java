
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminDashboardDto;
import org.example.service.AdminDashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/dashboard")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping
    public ResponseEntity<AdminDashboardDto.Response> getDashboard() {

        AdminDashboardDto.Response response =
                adminDashboardService.getDashboard();

        return ResponseEntity.ok(response);
    }
}
