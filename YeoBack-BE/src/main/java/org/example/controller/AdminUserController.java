
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminUserDto;
import org.example.service.AdminUserService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public AdminUserDto.PageResponse getUsers(
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "ALL") String role,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return adminUserService.getUsers(
                keyword,
                role,
                page,
                size
        );
    }

    @GetMapping("/{userId}")
    public AdminUserDto.DetailResponse getUser(
            @PathVariable Long userId
    ) {
        return adminUserService.getUser(userId);
    }
}
