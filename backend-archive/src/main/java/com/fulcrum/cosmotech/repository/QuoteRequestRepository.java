package com.fulcrum.cosmotech.repository;

import com.fulcrum.cosmotech.model.QuoteRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface QuoteRequestRepository extends JpaRepository<QuoteRequest, UUID> {
    List<QuoteRequest> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<QuoteRequest> findAllByOrderByCreatedAtDesc();
}
