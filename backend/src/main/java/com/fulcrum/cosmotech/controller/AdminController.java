package com.fulcrum.cosmotech.controller;

import com.fulcrum.cosmotech.model.Order;
import com.fulcrum.cosmotech.repository.OrderRepository;
import com.fulcrum.cosmotech.repository.UserRepository;
import com.fulcrum.cosmotech.service.ProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final UserRepository userRepository;
    private final ProductService productService;
    private final OrderRepository orderRepository;

    public AdminController(UserRepository userRepository, ProductService productService, OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.productService = productService;
        this.orderRepository = orderRepository;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long totalCustomers = userRepository.countByRoleIgnoreCase("CUSTOMER");
        long totalProducts = productService.getAllProducts().size();
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatusIgnoreCase("PLACED")
                + orderRepository.countByStatusIgnoreCase("CONFIRMED")
                + orderRepository.countByStatusIgnoreCase("PROCESSING");

        BigDecimal totalRevenue = orderRepository.findAll().stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("pendingOrders", pendingOrders);
        stats.put("totalRevenue", totalRevenue);

        return ResponseEntity.ok(stats);
    }
}
