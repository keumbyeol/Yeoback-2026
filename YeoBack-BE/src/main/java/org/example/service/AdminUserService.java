
package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.AdminUserDto;
import org.example.entity.User;
import org.example.entity.UserRole;
import org.example.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminUserService {

    private final UserRepository userRepository;

    public AdminUserDto.PageResponse getUsers(
            String keyword,
            String role,
            int page,
            int size
    ) {
        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "페이지는 0 이상, 크기는 1~100이어야 합니다."
            );
        }

        String searchKeyword = keyword == null
                ? ""
                : keyword.trim();

        UserRole filterRole = parseRole(role);

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
                        .and(Sort.by(Sort.Direction.DESC, "userId"))
        );

        Page<User> users = userRepository.searchAdminUsers(
                searchKeyword,
                filterRole,
                pageable
        );

        return AdminUserDto.PageResponse.from(users);
    }

    public AdminUserDto.DetailResponse getUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "회원을 찾을 수 없습니다."
                ));

        return AdminUserDto.DetailResponse.from(user);
    }

    private UserRole parseRole(String role) {
        if (role == null || role.isBlank()
                || role.equalsIgnoreCase("ALL")) {
            return null;
        }

        try {
            return UserRole.valueOf(
                    role.trim().toUpperCase(Locale.ROOT)
            );
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "올바르지 않은 회원 권한입니다."
            );
        }
    }
}
