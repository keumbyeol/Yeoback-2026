package org.example.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class ChecklistDto {
    public record Response(Long checklistId, Long plannerId, String content, boolean checked, int sortOrder) {}
    public record CreateRequest(@NotBlank @Size(max = 255) String content) {}
    public record UpdateRequest(String content, Boolean checked) {}
}
