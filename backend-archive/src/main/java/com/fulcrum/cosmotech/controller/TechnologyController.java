package com.fulcrum.cosmotech.controller;

import com.fulcrum.cosmotech.model.Technology;
import com.fulcrum.cosmotech.service.CatalogService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/technologies")
public class TechnologyController {

    private final CatalogService catalogService;

    public TechnologyController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping
    public ResponseEntity<List<Technology>> getAllTechnologies() {
        return ResponseEntity.ok(catalogService.getAllTechnologies());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Technology> getTechnologyById(@PathVariable UUID id) {
        try {
            return ResponseEntity.ok(catalogService.getTechnologyById(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<Technology> getTechnologyBySlug(@PathVariable String slug) {
        try {
            return ResponseEntity.ok(catalogService.getTechnologyBySlug(slug));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Technology> createTechnology(@RequestBody Technology technology) {
        return ResponseEntity.ok(catalogService.createTechnology(technology));
    }
}
