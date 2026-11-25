package org.example.controller;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.dto.ChallengeDto;
import org.example.service.AdminChallengeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/admin/challenges") @RequiredArgsConstructor
public class AdminChallengeController {
    private final AdminChallengeService adminChallengeService;
    @GetMapping public ResponseEntity<List<ChallengeDto.AdminResponse>> getChallenges(){return ResponseEntity.ok(adminChallengeService.getChallenges());}
    @GetMapping("/{challengeId}") public ResponseEntity<ChallengeDto.AdminResponse> getChallenge(@PathVariable Long challengeId){return ResponseEntity.ok(adminChallengeService.getChallenge(challengeId));}
    @PostMapping public ResponseEntity<ChallengeDto.AdminResponse> createChallenge(@Valid @RequestBody ChallengeDto.CreateRequest request){return ResponseEntity.ok(adminChallengeService.createChallenge(request));}
    @PutMapping("/{challengeId}") public ResponseEntity<ChallengeDto.AdminResponse> updateChallenge(@PathVariable Long challengeId,@Valid @RequestBody ChallengeDto.UpdateRequest request){return ResponseEntity.ok(adminChallengeService.updateChallenge(challengeId,request));}
    @PatchMapping("/{challengeId}/active") public ResponseEntity<ChallengeDto.AdminResponse> updateActive(@PathVariable Long challengeId,@Valid @RequestBody ChallengeDto.ActiveRequest request){return ResponseEntity.ok(adminChallengeService.updateActive(challengeId,request));}
    @PostMapping("/{challengeId}/regions") public ResponseEntity<ChallengeDto.AdminResponse> addRegion(@PathVariable Long challengeId,@Valid @RequestBody ChallengeDto.RegionRequest request){return ResponseEntity.ok(adminChallengeService.addRegion(challengeId,request));}
    @PutMapping("/{challengeId}/regions/{regionId}") public ResponseEntity<ChallengeDto.AdminResponse> updateRegion(@PathVariable Long challengeId,@PathVariable Long regionId,@Valid @RequestBody ChallengeDto.RegionRequest request){return ResponseEntity.ok(adminChallengeService.updateRegion(challengeId,regionId,request));}
    @DeleteMapping("/{challengeId}/regions/{regionId}") public ResponseEntity<Void> deleteRegion(@PathVariable Long challengeId,@PathVariable Long regionId){adminChallengeService.deleteRegion(challengeId,regionId);return ResponseEntity.noContent().build();}
    @PostMapping("/{challengeId}/items") public ResponseEntity<ChallengeDto.AdminResponse> addItem(@PathVariable Long challengeId,@Valid @RequestBody ChallengeDto.ItemRequest request){return ResponseEntity.ok(adminChallengeService.addItem(challengeId,request));}
    @PutMapping("/{challengeId}/items/{itemId}") public ResponseEntity<ChallengeDto.AdminResponse> updateItem(@PathVariable Long challengeId,@PathVariable Long itemId,@Valid @RequestBody ChallengeDto.ItemRequest request){return ResponseEntity.ok(adminChallengeService.updateItem(challengeId,itemId,request));}
    @DeleteMapping("/{challengeId}/items/{itemId}") public ResponseEntity<Void> deleteItem(@PathVariable Long challengeId,@PathVariable Long itemId){adminChallengeService.deleteItem(challengeId,itemId);return ResponseEntity.noContent().build();}
    @GetMapping("/submissions") public ResponseEntity<List<ChallengeDto.SubmissionResponse>> getSubmissions(@RequestParam(required=false) String status){return ResponseEntity.ok(adminChallengeService.getSubmissions(status));}
    @PatchMapping("/submissions/{submissionId}/approve") public ResponseEntity<ChallengeDto.SubmissionResponse> approveSubmission(@PathVariable Long submissionId){return ResponseEntity.ok(adminChallengeService.approveSubmission(submissionId));}
    @PatchMapping("/submissions/{submissionId}/reject") public ResponseEntity<ChallengeDto.SubmissionResponse> rejectSubmission(@PathVariable Long submissionId,@Valid @RequestBody ChallengeDto.RejectRequest request){return ResponseEntity.ok(adminChallengeService.rejectSubmission(submissionId,request.getReason()));}
}
