package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.config.JwtUtil;
import org.example.dto.TravelDto;
import org.example.service.TravelService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/v1/travels")
@RequiredArgsConstructor
public class TravelController {

    private final TravelService travelService;
    private final JwtUtil jwtUtil;

    // 로그인한 사용자 loginId 추출
    private String getLoginId(String authHeader) {
        String token = authHeader.substring(7);
        return jwtUtil.extractLoginId(token);
    }

    // 여행 생성
    @PostMapping
    public ResponseEntity<TravelDto.TravelResponse> createTravel(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody TravelDto.CreateRequest request) {
        return ResponseEntity.ok(travelService.createTravel(getLoginId(authHeader), request));
    }

    // 내 여행 목록 조회
    @GetMapping
    public ResponseEntity<List<TravelDto.TravelResponse>> getMyTravels(
            @RequestHeader("Authorization") String authHeader) {
        return ResponseEntity.ok(travelService.getMyTravels(getLoginId(authHeader)));
    }

    // 여행 상세 조회 (일정 포함)
    @GetMapping("/{travelId}")
    public ResponseEntity<TravelDto.TravelDetailResponse> getTravel(
            @PathVariable Long travelId) {
        return ResponseEntity.ok(travelService.getTravel(travelId));
    }

    // 여행 수정
    @PutMapping("/{travelId}")
    public ResponseEntity<TravelDto.TravelResponse> updateTravel(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long travelId,
            @RequestBody TravelDto.UpdateRequest request) {
        return ResponseEntity.ok(travelService.updateTravel(travelId, getLoginId(authHeader), request));
    }

    // 여행 삭제
    @DeleteMapping("/{travelId}")
    public ResponseEntity<String> deleteTravel(
            @RequestHeader("Authorization") String authHeader,
            @PathVariable Long travelId) {
        travelService.deleteTravel(travelId, getLoginId(authHeader));
        return ResponseEntity.ok("여행이 삭제되었습니다.");
    }

    // 초대 코드로 일행 참여
    @PostMapping("/join")
    public ResponseEntity<String> joinTravel(
            @RequestHeader("Authorization") String authHeader,
            @RequestBody TravelDto.JoinRequest request) {
        travelService.joinTravel(getLoginId(authHeader), request);
        return ResponseEntity.ok("여행에 참여했습니다.");
    }

    // 일정 상세 추가
    @PostMapping("/{travelId}/details")
    public ResponseEntity<TravelDto.DetailResponse> addDetail(
            @PathVariable Long travelId,
            @RequestBody TravelDto.AddDetailRequest request) {
        return ResponseEntity.ok(travelService.addDetail(travelId, request));
    }

    // 일정 상세 수정
    @PutMapping("/details/{detailId}")
    public ResponseEntity<TravelDto.DetailResponse> updateDetail(
            @PathVariable Long detailId,
            @RequestBody TravelDto.UpdateDetailRequest request) {
        return ResponseEntity.ok(travelService.updateDetail(detailId, request));
    }

    // 일정 상세 삭제
    @DeleteMapping("/details/{detailId}")
    public ResponseEntity<String> deleteDetail(@PathVariable Long detailId) {
        travelService.deleteDetail(detailId);
        return ResponseEntity.ok("일정이 삭제되었습니다.");
    }
}
