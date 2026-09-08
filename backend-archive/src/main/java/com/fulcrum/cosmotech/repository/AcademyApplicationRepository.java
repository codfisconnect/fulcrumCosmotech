package com.fulcrum.cosmotech.repository;

import com.fulcrum.cosmotech.model.AcademyApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface AcademyApplicationRepository extends JpaRepository<AcademyApplication, UUID> {
    List<AcademyApplication> findByUserIdOrderByCreatedAtDesc(UUID userId);
    List<AcademyApplication> findAllByOrderByCreatedAtDesc();
}
