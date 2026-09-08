package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "technologies")
public class Technology {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    private String tagline;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Column(name = "is_professional_only", nullable = false)
    private boolean isProfessionalOnly = true;

    private String wavelength;

    @Column(name = "power_output")
    private String powerOutput;

    @Column(name = "cooling_system")
    private String coolingSystem;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technology_applications", joinColumns = @JoinColumn(name = "technology_id"))
    @Column(name = "application")
    private List<String> applications;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "technology_benefits", joinColumns = @JoinColumn(name = "technology_id"))
    @Column(name = "benefit")
    private List<String> benefits;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Technology() {}

    public Technology(UUID id, String slug, String name, String category, String tagline, String description,
                      String imageUrl, boolean isProfessionalOnly, String wavelength, String powerOutput,
                      String coolingSystem, List<String> applications, List<String> benefits, LocalDateTime createdAt) {
        this.id = id;
        this.slug = slug;
        this.name = name;
        this.category = category;
        this.tagline = tagline;
        this.description = description;
        this.imageUrl = imageUrl;
        this.isProfessionalOnly = isProfessionalOnly;
        this.wavelength = wavelength;
        this.powerOutput = powerOutput;
        this.coolingSystem = coolingSystem;
        this.applications = applications;
        this.benefits = benefits;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isProfessionalOnly() { return isProfessionalOnly; }
    public void setProfessionalOnly(boolean professionalOnly) { isProfessionalOnly = professionalOnly; }

    public String getWavelength() { return wavelength; }
    public void setWavelength(String wavelength) { this.wavelength = wavelength; }

    public String getPowerOutput() { return powerOutput; }
    public void setPowerOutput(String powerOutput) { this.powerOutput = powerOutput; }

    public String getCoolingSystem() { return coolingSystem; }
    public void setCoolingSystem(String coolingSystem) { this.coolingSystem = coolingSystem; }

    public List<String> getApplications() { return applications; }
    public void setApplications(List<String> applications) { this.applications = applications; }

    public List<String> getBenefits() { return benefits; }
    public void setBenefits(List<String> benefits) { this.benefits = benefits; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static TechnologyBuilder builder() {
        return new TechnologyBuilder();
    }

    public static class TechnologyBuilder {
        private UUID id;
        private String slug;
        private String name;
        private String category;
        private String tagline;
        private String description;
        private String imageUrl;
        private boolean isProfessionalOnly = true;
        private String wavelength;
        private String powerOutput;
        private String coolingSystem;
        private List<String> applications;
        private List<String> benefits;
        private LocalDateTime createdAt;

        public TechnologyBuilder id(UUID id) { this.id = id; return this; }
        public TechnologyBuilder slug(String slug) { this.slug = slug; return this; }
        public TechnologyBuilder name(String name) { this.name = name; return this; }
        public TechnologyBuilder category(String category) { this.category = category; return this; }
        public TechnologyBuilder tagline(String tagline) { this.tagline = tagline; return this; }
        public TechnologyBuilder description(String description) { this.description = description; return this; }
        public TechnologyBuilder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }
        public TechnologyBuilder isProfessionalOnly(boolean isProfessionalOnly) { this.isProfessionalOnly = isProfessionalOnly; return this; }
        public TechnologyBuilder wavelength(String wavelength) { this.wavelength = wavelength; return this; }
        public TechnologyBuilder powerOutput(String powerOutput) { this.powerOutput = powerOutput; return this; }
        public TechnologyBuilder coolingSystem(String coolingSystem) { this.coolingSystem = coolingSystem; return this; }
        public TechnologyBuilder applications(List<String> applications) { this.applications = applications; return this; }
        public TechnologyBuilder benefits(List<String> benefits) { this.benefits = benefits; return this; }
        public TechnologyBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Technology build() {
            return new Technology(id, slug, name, category, tagline, description, imageUrl, isProfessionalOnly, wavelength, powerOutput, coolingSystem, applications, benefits, createdAt);
        }
    }
}
