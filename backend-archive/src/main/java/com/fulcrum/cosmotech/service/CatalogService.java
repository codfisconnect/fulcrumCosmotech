package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.model.Product;
import com.fulcrum.cosmotech.model.Technology;
import com.fulcrum.cosmotech.repository.ProductRepository;
import com.fulcrum.cosmotech.repository.TechnologyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final TechnologyRepository technologyRepository;

    public CatalogService(ProductRepository productRepository, TechnologyRepository technologyRepository) {
        this.productRepository = productRepository;
        this.technologyRepository = technologyRepository;
    }

    // ==========================================
    // PRODUCTS
    // ==========================================
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(UUID id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + id));
    }

    public Product getProductBySlug(String slug) {
        return productRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Product not found with slug: " + slug));
    }

    @Transactional
    public Product createProduct(Product product) {
        if (product.getSlug() == null || product.getSlug().trim().isEmpty()) {
            product.setSlug(generateProductSlug(product.getName()));
        }
        if (productRepository.existsBySlug(product.getSlug())) {
            throw new IllegalArgumentException("Product slug already exists: " + product.getSlug());
        }
        return productRepository.save(product);
    }

    @Transactional
    public Product updateProduct(UUID id, Product updatedProduct) {
        Product existing = getProductById(id);
        
        existing.setName(updatedProduct.getName());
        existing.setCategory(updatedProduct.getCategory());
        existing.setSize(updatedProduct.getSize());
        existing.setPrice(updatedProduct.getPrice());
        existing.setDescription(updatedProduct.getDescription());
        existing.setImageUrl(updatedProduct.getImageUrl());
        existing.setInStock(updatedProduct.isInStock());
        existing.setActiveIngredients(updatedProduct.getActiveIngredients());
        existing.setSkinType(updatedProduct.getSkinType());
        existing.setUsageInstructions(updatedProduct.getUsageInstructions());
        
        // If name changed and slug is not customized, update slug
        if (!existing.getName().equalsIgnoreCase(updatedProduct.getName())) {
            String newSlug = generateProductSlug(updatedProduct.getName());
            if (!newSlug.equals(existing.getSlug()) && !productRepository.existsBySlug(newSlug)) {
                existing.setSlug(newSlug);
            }
        }

        return productRepository.save(existing);
    }

    @Transactional
    public void deleteProduct(UUID id) {
        if (!productRepository.existsById(id)) {
            throw new IllegalArgumentException("Product not found with id: " + id);
        }
        productRepository.deleteById(id);
    }

    private String generateProductSlug(String name) {
        return name.toLowerCase()
                .replaceAll("[^a-z0-9\\s]", "")
                .replaceAll("\\s+", "-");
    }

    // ==========================================
    // TECHNOLOGIES (DEVICES)
    // ==========================================
    public List<Technology> getAllTechnologies() {
        return technologyRepository.findAll();
    }

    public Technology getTechnologyById(UUID id) {
        return technologyRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Device not found with id: " + id));
    }

    public Technology getTechnologyBySlug(String slug) {
        return technologyRepository.findBySlug(slug)
                .orElseThrow(() -> new IllegalArgumentException("Device not found with slug: " + slug));
    }

    @Transactional
    public Technology createTechnology(Technology technology) {
        if (technology.getSlug() == null || technology.getSlug().trim().isEmpty()) {
            technology.setSlug(generateProductSlug(technology.getName()));
        }
        return technologyRepository.save(technology);
    }
}
