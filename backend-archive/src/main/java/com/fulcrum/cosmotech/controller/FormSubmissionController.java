package com.fulcrum.cosmotech.controller;

import com.fulcrum.cosmotech.dto.AcademyApplicationDto;
import com.fulcrum.cosmotech.dto.EnquiryDto;
import com.fulcrum.cosmotech.dto.QuoteRequestDto;
import com.fulcrum.cosmotech.model.AcademyApplication;
import com.fulcrum.cosmotech.model.Enquiry;
import com.fulcrum.cosmotech.model.QuoteRequest;
import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.UserRepository;
import com.fulcrum.cosmotech.service.FormSubmissionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class FormSubmissionController {

    private final FormSubmissionService formSubmissionService;
    private final UserRepository userRepository;

    public FormSubmissionController(FormSubmissionService formSubmissionService, UserRepository userRepository) {
        this.formSubmissionService = formSubmissionService;
        this.userRepository = userRepository;
    }

    private User getAuthenticatedUser(UserDetails userDetails) {
        if (userDetails == null) return null;
        return userRepository.findByEmail(userDetails.getUsername()).orElse(null);
    }

    // ==========================================
    // B2B QUOTE REQUESTS
    // ==========================================
    @PostMapping("/quotes")
    public ResponseEntity<QuoteRequest> submitQuote(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody QuoteRequestDto dto) {
        User user = getAuthenticatedUser(userDetails);
        QuoteRequest result = formSubmissionService.submitQuoteRequest(dto, user);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/quotes")
    public ResponseEntity<List<QuoteRequest>> getQuotes(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).build();
        }

        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getRole().equalsIgnoreCase("admin")) {
            return ResponseEntity.ok(formSubmissionService.getAllQuotes());
        } else {
            return ResponseEntity.ok(formSubmissionService.getUserQuotes(user.getId()));
        }
    }

    @PutMapping("/quotes/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<QuoteRequest> updateQuoteStatus(
            @PathVariable UUID id,
            @RequestParam String status) {
        try {
            QuoteRequest result = formSubmissionService.updateQuoteStatus(id, status);
            return ResponseEntity.ok(result);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ==========================================
    // FAAASt ACADEMY ENROLLMENT
    // ==========================================
    @PostMapping("/academy/apply")
    public ResponseEntity<AcademyApplication> submitAcademyApplication(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody AcademyApplicationDto dto) {
        User user = getAuthenticatedUser(userDetails);
        AcademyApplication result = formSubmissionService.submitAcademyApplication(dto, user);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/academy/applications")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AcademyApplication>> getAcademyApplications() {
        return ResponseEntity.ok(formSubmissionService.getAllAcademyApplications());
    }

    // ==========================================
    // ENQUIRIES (CONTACT / CLINICAL CONSULTING)
    // ==========================================
    @PostMapping("/enquiries")
    public ResponseEntity<Enquiry> submitEnquiry(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody EnquiryDto dto) {
        User user = getAuthenticatedUser(userDetails);
        Enquiry result = formSubmissionService.submitEnquiry(dto, user);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/enquiries")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Enquiry>> getEnquiries() {
        return ResponseEntity.ok(formSubmissionService.getAllEnquiries());
    }
}
