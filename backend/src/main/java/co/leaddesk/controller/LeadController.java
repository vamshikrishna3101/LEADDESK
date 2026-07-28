package co.leaddesk.controller;

import co.leaddesk.dto.Dtos.CreateLeadRequest;
import co.leaddesk.dto.Dtos.LeadResponse;
import co.leaddesk.dto.Dtos.UpdateStatusRequest;
import co.leaddesk.entity.Lead;
import co.leaddesk.exception.NotFoundException;
import co.leaddesk.repository.LeadRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
public class LeadController {

    private final LeadRepository leadRepository;

    /** Public — no auth required, this is the landing page form submission. */
    @PostMapping("/api/leads")
    public ResponseEntity<LeadResponse> create(@Valid @RequestBody CreateLeadRequest request) {
        Lead lead = new Lead();
        lead.setName(request.name());
        lead.setEmail(request.email());
        lead.setBudgetRange(request.budgetRange());
        lead.setMessage(request.message());
        leadRepository.save(lead);
        return ResponseEntity.status(201).body(toResponse(lead));
    }

    /** Admin-only — enforced via SecurityConfig's /api/admin/** rule. */
    @GetMapping("/api/admin/leads")
    public List<LeadResponse> list(@RequestParam(required = false) String status,
                                    @RequestParam(required = false) String search) {
        Lead.Status statusEnum = null;
        if (status != null && !status.isBlank()) {
            statusEnum = Lead.Status.valueOf(status.toUpperCase());
        }
        return leadRepository.search(statusEnum, search).stream().map(this::toResponse).toList();
    }

    @PatchMapping("/api/admin/leads/{id}/status")
    public ResponseEntity<LeadResponse> updateStatus(@PathVariable UUID id,
                                                       @Valid @RequestBody UpdateStatusRequest request) {
        Lead lead = leadRepository.findById(id).orElseThrow(() -> new NotFoundException("Lead not found"));
        lead.setStatus(Lead.Status.valueOf(request.status().toUpperCase()));
        leadRepository.save(lead);
        return ResponseEntity.ok(toResponse(lead));
    }

    private LeadResponse toResponse(Lead lead) {
        return new LeadResponse(
                lead.getId().toString(), lead.getName(), lead.getEmail(), lead.getBudgetRange(),
                lead.getMessage(), lead.getStatus().name(), lead.getCreatedAt()
        );
    }
}
