package org.example.service;

import lombok.RequiredArgsConstructor;
import org.example.dto.DestinationDto;
import org.example.entity.Destination;
import org.example.repository.DestinationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DestinationService {

    private final DestinationRepository destinationRepository;

    // 전체 조회
    @Transactional(readOnly = true)
    public List<DestinationDto.Response> getAll() {
        return destinationRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // 카테고리별 조회
    @Transactional(readOnly = true)
    public List<DestinationDto.Response> getByCategory(String category) {
        return destinationRepository.findByCategory(category).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // 키워드 검색
    @Transactional(readOnly = true)
    public List<DestinationDto.Response> search(String keyword) {
        return destinationRepository.findByNameContainingIgnoreCase(keyword).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // 단건 조회
    @Transactional(readOnly = true)
    public DestinationDto.Response getById(Long destId) {
        Destination dest = destinationRepository.findById(destId)
                .orElseThrow(() -> new RuntimeException("장소를 찾을 수 없습니다."));
        return toResponse(dest);
    }

    private DestinationDto.Response toResponse(Destination dest) {
        return new DestinationDto.Response(
                dest.getDestId(),
                dest.getName(),
                dest.getCategory(),
                dest.getAddress(),
                dest.getLatitude(),
                dest.getLongitude(),
                dest.getImageUrl()
        );
    }
}
