package com.fulcrum.cosmotech.controller;

import com.fulcrum.cosmotech.exception.ResourceNotFoundException;
import com.fulcrum.cosmotech.model.Technology;
import com.fulcrum.cosmotech.service.TechnologyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/technologies")
public class TechnologyController {

    private final TechnologyService technologyService;

    public TechnologyController(TechnologyService technologyService) {
        this.technologyService = technologyService;
    }

    @GetMapping
    public ResponseEntity<List<Technology>> getAllTechnologies() {
        return ResponseEntity.ok(technologyService.getAllTechnologies());
    }

    @GetMapping("/{idOrSlug}")
    public ResponseEntity<Technology> getTechnologyByIdOrSlug(@PathVariable String idOrSlug) {
        Technology technology = technologyService.getTechnologyByIdOrSlug(idOrSlug)
                .orElseThrow(() -> new ResourceNotFoundException("Technology device not found with ID or slug: " + idOrSlug));
        return ResponseEntity.ok(technology);
    }
}
