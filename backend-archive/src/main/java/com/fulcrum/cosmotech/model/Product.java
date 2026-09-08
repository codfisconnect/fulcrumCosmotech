package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category;

    @Column(nullable = false)
    private String size;

    @Column(nullable = false)
    private BigDecimal price;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "image_url", nullable = false)
    private String imageUrl;

    @Column(name = "in_stock", nullable = false)
    private boolean inStock = true;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_ingredients", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "ingredient")
    private List<String> activeIngredients;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "product_skin_types", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "skin_type")
    private List<String> skinType;

    @Column(name = "usage_instructions", columnDefinition = "TEXT")
    private String usageInstructions;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Product() {}

    public Product(UUID id, String slug, String name, String category, String size, BigDecimal price, String description,
                   String imageUrl, boolean inStock, List<String> activeIngredients, List<String> skinType,
                   String usageInstructions, LocalDateTime createdAt) {
        this.id = id;
        this.slug = slug;
        this.name = name;
        this.category = category;
        this.size = size;
        this.price = price;
        this.description = description;
        this.imageUrl = imageUrl;
        this.inStock = inStock;
        this.activeIngredients = activeIngredients;
        this.skinType = skinType;
        this.usageInstructions = usageInstructions;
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

    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public boolean isInStock() { return inStock; }
    public void setInStock(boolean inStock) { this.inStock = inStock; }

    public List<String> getActiveIngredients() { return activeIngredients; }
    public void setActiveIngredients(List<String> activeIngredients) { this.activeIngredients = activeIngredients; }

    public List<String> getSkinType() { return skinType; }
    public void setSkinType(List<String> skinType) { this.skinType = skinType; }

    public String getUsageInstructions() { return usageInstructions; }
    public void setUsageInstructions(String usageInstructions) { this.usageInstructions = usageInstructions; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static ProductBuilder builder() {
        return new ProductBuilder();
    }

    public static class ProductBuilder {
        private UUID id;
        private String slug;
        private String name;
        private String category;
        private String size;
        private BigDecimal price;
        private String description;
        private String imageUrl;
        private boolean inStock = true;
        private List<String> activeIngredients;
        private List<String> skinType;
        private String usageInstructions;
        private LocalDateTime createdAt;

        public ProductBuilder id(UUID id) { this.id = id; return this; }
        public ProductBuilder slug(String slug) { this.slug = slug; return this; }
        public ProductBuilder name(String name) { this.name = name; return this; }
        public ProductBuilder category(String category) { this.category = category; return this; }
        public ProductBuilder size(String size) { this.size = size; return this; }
        public ProductBuilder price(BigDecimal price) { this.price = price; return this; }
        public ProductBuilder description(String description) { this.description = description; return this; }
        public ProductBuilder imageUrl(String imageUrl) { this.imageUrl = imageUrl; return this; }
        public ProductBuilder inStock(boolean inStock) { this.inStock = inStock; return this; }
        public ProductBuilder activeIngredients(List<String> activeIngredients) { this.activeIngredients = activeIngredients; return this; }
        public ProductBuilder skinType(List<String> skinType) { this.skinType = skinType; return this; }
        public ProductBuilder usageInstructions(String usageInstructions) { this.usageInstructions = usageInstructions; return this; }
        public ProductBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Product build() {
            return new Product(id, slug, name, category, size, price, description, imageUrl, inStock, activeIngredients, skinType, usageInstructions, createdAt);
        }
    }
}
