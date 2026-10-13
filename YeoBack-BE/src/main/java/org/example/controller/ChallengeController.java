
package org.example.controller;

import lombok.RequiredArgsConstructor;
import org.example.dto.ChallengeDto;
import org.example.service.ChallengeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/challenges")
@RequiredArgsConstructor
public class ChallengeController {

    private final ChallengeService challengeService;

    @GetMapping
    public ResponseEntity<List<ChallengeDto.SummaryResponse>> getChallenges(
            Authentication authentication
    ) {
        List<ChallengeDto.SummaryResponse> response =
                challengeService.getChallenges(
                        authentication.getName()
                );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{challengeId}")
    public ResponseEntity<ChallengeDto.DetailResponse> getChallenge(
            @PathVariable Long challengeId,
            Authentication authentication
    ) {
        ChallengeDto.DetailResponse response =
                challengeService.getChallenge(
                        authentication.getName(),
                        challengeId
                );

        return ResponseEntity.ok(response);
    }

    @PostMapping("/{challengeId}/regions/{regionId}/reveal")
    public ResponseEntity<ChallengeDto.RevealResponse> revealRegion(
            @PathVariable Long challengeId,
            @PathVariable Long regionId,
            Authentication authentication
    ) {
        ChallengeDto.RevealResponse response =
                challengeService.revealRegion(
                        authentication.getName(),
                        challengeId,
                        regionId
                );

        return ResponseEntity.ok(response);
    }
}
