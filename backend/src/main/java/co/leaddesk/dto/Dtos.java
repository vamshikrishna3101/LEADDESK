package co.leaddesk.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public class Dtos {

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record AdminResponse(String email) {}

    public record CreateLeadRequest(
            @NotBlank @Size(max = 120) String name,
            @NotBlank @Email String email,
            @NotBlank String budgetRange,
            @Size(max = 2000) String message
    ) {}

    public record LeadResponse(
            String id,
            String name,
            String email,
            String budgetRange,
            String message,
            String status,
            Instant createdAt
    ) {}

    public record UpdateStatusRequest(@NotBlank String status) {}
}
