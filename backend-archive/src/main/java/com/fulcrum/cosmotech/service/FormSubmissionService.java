package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.dto.AcademyApplicationDto;
import com.fulcrum.cosmotech.dto.EnquiryDto;
import com.fulcrum.cosmotech.dto.QuoteRequestDto;
import com.fulcrum.cosmotech.model.AcademyApplication;
import com.fulcrum.cosmotech.model.Enquiry;
import com.fulcrum.cosmotech.model.QuoteRequest;
import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.AcademyApplicationRepository;
import com.fulcrum.cosmotech.repository.EnquiryRepository;
import com.fulcrum.cosmotech.repository.QuoteRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class FormSubmissionService {

    private final QuoteRequestRepository quoteRequestRepository;
    private final AcademyApplicationRepository academyApplicationRepository;
    private final EnquiryRepository enquiryRepository;

    public FormSubmissionService(QuoteRequestRepository quoteRequestRepository,
                                 AcademyApplicationRepository academyApplicationRepository,
                                 EnquiryRepository enquiryRepository) {
        this.quoteRequestRepository = quoteRequestRepository;
        this.academyApplicationRepository = academyApplicationRepository;
        this.enquiryRepository = enquiryRepository;
    }

    // ==========================================
    // QUOTE REQUESTS
    // ==========================================
    @Transactional
    public QuoteRequest submitQuoteRequest(QuoteRequestDto dto, User user) {
        QuoteRequest request = QuoteRequest.builder()
                .user(user)
                .fullName(dto.getFullName())
                .email(dto.getEmail().trim().toLowerCase())
                .phone(dto.getPhone())
                .clinicName(dto.getClinicName())
                .city(dto.getCity())
                .interestedDevice(dto.getInterestedDevice())
                .notes(dto.getNotes())
                .status("New")
                .build();
        return quoteRequestRepository.save(request);
    }

    public List<QuoteRequest> getUserQuotes(UUID userId) {
        return quoteRequestRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<QuoteRequest> getAllQuotes() {
        return quoteRequestRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public QuoteRequest updateQuoteStatus(UUID id, String status) {
        QuoteRequest request = quoteRequestRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Quote request not found with id: " + id));
        request.setStatus(status);
        return quoteRequestRepository.save(request);
    }

    // ==========================================
    // ACADEMY APPLICATIONS
    // ==========================================
    @Transactional
    public AcademyApplication submitAcademyApplication(AcademyApplicationDto dto, User user) {
        AcademyApplication application = AcademyApplication.builder()
                .user(user)
                .fullName(dto.getFullName())
                .email(dto.getEmail().trim().toLowerCase())
                .phone(dto.getPhone())
                .qualification(dto.getQualification())
                .courseTitle(dto.getCourseTitle())
                .city(dto.getCity())
                .build();
        return academyApplicationRepository.save(application);
    }

    public List<AcademyApplication> getUserApplications(UUID userId) {
        return academyApplicationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<AcademyApplication> getAllAcademyApplications() {
        return academyApplicationRepository.findAllByOrderByCreatedAtDesc();
    }

    // ==========================================
    // ENQUIRIES (CONTACT & CONSULTING BOOKINGS)
    // ==========================================
    @Transactional
    public Enquiry submitEnquiry(EnquiryDto dto, User user) {
        Enquiry enquiry = Enquiry.builder()
                .user(user)
                .fullName(dto.getFullName())
                .email(dto.getEmail().trim().toLowerCase())
                .phone(dto.getPhone())
                .subject(dto.getSubject())
                .message(dto.getMessage())
                .build();
        return enquiryRepository.save(enquiry);
    }

    public List<Enquiry> getAllEnquiries() {
        return enquiryRepository.findAllByOrderByCreatedAtDesc();
    }
}
