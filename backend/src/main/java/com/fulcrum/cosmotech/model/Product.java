package com.fulcrum.cosmotech.model;

import java.math.BigDecimal;
import java.util.List;

public class Product {
    private String id;
    private String slug;
    private String name;
    private String category;
    private BigDecimal price;
    private String formattedPrice;
    private String imageUrl;
    private String description;
    private String size;
    private boolean inStock;
    private List<String> activeIngredients;
    private List<String> keyBenefits;
    private List<String> suitableFor;
    private String usageInstructions;

    public Product() {
    }

    public Product(String id, String slug, String name, String category, BigDecimal price,
                   String formattedPrice, String imageUrl, String description, String size,
                   boolean inStock, List<String> activeIngredients, List<String> keyBenefits,
                   List<String> suitableFor, String usageInstructions) {
        this.id = id;
        this.slug = slug;
        this.name = name;
        this.category = category;
        this.price = price;
        this.formattedPrice = formattedPrice;
        this.imageUrl = imageUrl;
        this.description = description;
        this.size = size;
        this.inStock = inStock;
        this.activeIngredients = activeIngredients;
        this.keyBenefits = keyBenefits;
        this.suitableFor = suitableFor;
        this.usageInstructions = usageInstructions;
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

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public String getFormattedPrice() {
        return formattedPrice;
    }

    public void setFormattedPrice(String formattedPrice) {
        this.formattedPrice = formattedPrice;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSize() {
        return size;
    }

    public void setSize(String size) {
        this.size = size;
    }

    public boolean isInStock() {
        return inStock;
    }

    public void setInStock(boolean inStock) {
        this.inStock = inStock;
    }

    public List<String> getActiveIngredients() {
        return activeIngredients;
    }

    public void setActiveIngredients(List<String> activeIngredients) {
        this.activeIngredients = activeIngredients;
    }

    public List<String> getKeyBenefits() {
        return keyBenefits;
    }

    public void setKeyBenefits(List<String> keyBenefits) {
        this.keyBenefits = keyBenefits;
    }

    public List<String> getSuitableFor() {
        return suitableFor;
    }

    public void setSuitableFor(List<String> suitableFor) {
        this.suitableFor = suitableFor;
    }

    public String getUsageInstructions() {
        return usageInstructions;
    }

    public void setUsageInstructions(String usageInstructions) {
        this.usageInstructions = usageInstructions;
    }
}
