package org.example.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.dto.ChallengeDto;
import org.example.service.ChallengeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/challenges") @RequiredArgsConstructor
public class ChallengeController {
    private final ChallengeService challengeService;
    @GetMapping public ResponseEntity<List<ChallengeDto.SummaryResponse>> getChallenges(Authentication authentication){
        return ResponseEntity.ok(challengeService.getChallenges(authentication.getName()));
    }
    @GetMapping("/{challengeId}") public ResponseEntity<ChallengeDto.DetailResponse> getChallenge(@PathVariable Long challengeId,Authentication authentication){
        return ResponseEntity.ok(challengeService.getChallenge(authentication.getName(),challengeId));
    }
    @PostMapping("/{challengeId}/regions/{regionId}/reveal") public ResponseEntity<ChallengeDto.RevealResponse> revealRegion(
            @PathVariable Long challengeId,@PathVariable Long regionId,Authentication authentication){
        return ResponseEntity.ok(challengeService.revealRegion(authentication.getName(),challengeId,regionId));
    }
    @PostMapping("/{challengeId}/items/{itemId}/submissions") public ResponseEntity<ChallengeDto.SubmissionResponse> submitPhoto(
            @PathVariable Long challengeId,@PathVariable Long itemId,@Valid @RequestBody ChallengeDto.PhotoSubmitRequest request,Authentication authentication){
        return ResponseEntity.ok(challengeService.submitPhoto(authentication.getName(),challengeId,itemId,request.getImageUrl()));
    }
    @GetMapping("/{challengeId}/submissions/me") public ResponseEntity<List<ChallengeDto.SubmissionResponse>> getMySubmissions(
            @PathVariable Long challengeId,Authentication authentication){
        return ResponseEntity.ok(challengeService.getMySubmissions(authentication.getName(),challengeId));
    }
}
