package com.fulcrum.cosmotech.model;

import java.util.List;

public class Technology {
    private String id;
    private String slug;
    private String name;
    private String category;
    private String tagline;
    private String description;
    private String imageUrl;
    private String mainImage;
    private List<GalleryImage> galleryImages;
    private boolean isProfessionalOnly;
    private String wavelength;
    private String powerOutput;
    private String coolingSystem;
    private List<String> applications;
    private List<String> benefits;

    public record GalleryImage(int id, String label, String url) {}

    public Technology() {
    }

    public Technology(String id, String slug, String name, String category, String tagline,
                      String description, String imageUrl, String mainImage,
                      List<GalleryImage> galleryImages, boolean isProfessionalOnly,
                      String wavelength, String powerOutput, String coolingSystem,
                      List<String> applications, List<String> benefits) {
        this.id = id;
        this.slug = slug;
        this.name = name;
        this.category = category;
        this.tagline = tagline;
        this.description = description;
        this.imageUrl = imageUrl;
        this.mainImage = mainImage;
        this.galleryImages = galleryImages;
        this.isProfessionalOnly = isProfessionalOnly;
        this.wavelength = wavelength;
        this.powerOutput = powerOutput;
        this.coolingSystem = coolingSystem;
        this.applications = applications;
        this.benefits = benefits;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getTagline() {
        return tagline;
    }

    public void setTagline(String tagline) {
        this.tagline = tagline;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getMainImage() {
        return mainImage;
    }

    public void setMainImage(String mainImage) {
        this.mainImage = mainImage;
    }

    public List<GalleryImage> getGalleryImages() {
        return galleryImages;
    }

    public void setGalleryImages(List<GalleryImage> galleryImages) {
        this.galleryImages = galleryImages;
    }

    public boolean isProfessionalOnly() {
        return isProfessionalOnly;
    }

    public void setProfessionalOnly(boolean professionalOnly) {
        isProfessionalOnly = professionalOnly;
    }

    public String getWavelength() {
        return wavelength;
    }

    public void setWavelength(String wavelength) {
        this.wavelength = wavelength;
    }

    public String getPowerOutput() {
        return powerOutput;
    }

    public void setPowerOutput(String powerOutput) {
        this.powerOutput = powerOutput;
    }

    public String getCoolingSystem() {
        return coolingSystem;
    }

    public void setCoolingSystem(String coolingSystem) {
        this.coolingSystem = coolingSystem;
    }

    public List<String> getApplications() {
        return applications;
    }

    public void setApplications(List<String> applications) {
        this.applications = applications;
    }

    public List<String> getBenefits() {
        return benefits;
    }

    public void setBenefits(List<String> benefits) {
        this.benefits = benefits;
    }
}
