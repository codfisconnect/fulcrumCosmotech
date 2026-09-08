package com.fulcrum.cosmotech.service;

import com.fulcrum.cosmotech.dto.OrderItemDto;
import com.fulcrum.cosmotech.dto.OrderPlacementRequest;
import com.fulcrum.cosmotech.model.Order;
import com.fulcrum.cosmotech.model.OrderItem;
import com.fulcrum.cosmotech.model.Product;
import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.OrderRepository;
import com.fulcrum.cosmotech.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final Random random = new Random();

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    @Transactional
    public Order placeOrder(OrderPlacementRequest request, User user) {
        // Generate Order ID format: FC-SKIN-YYYY-XXXXXX
        int year = LocalDate.now().getYear();
        int randomDigits = 100000 + random.nextInt(900000);
        String orderId = String.format("FC-SKIN-%d-%d", year, randomDigits);

        Order order = Order.builder()
                .id(orderId)
                .user(user)
                .customerName(request.getFullName())
                .email(request.getEmail().trim().toLowerCase())
                .date(LocalDate.now())
                .address(request.getAddress())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .paymentMethod(request.getPaymentMethod())
                .status("Processing")
                .estDelivery(LocalDate.now().plusDays(4)) // Default estimate delivery to 4 days out
                .items(new ArrayList<>())
                .build();

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemDto itemDto : request.getItems()) {
            Product product = productRepository.findById(itemDto.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found with id: " + itemDto.getProductId()));

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(itemDto.getQuantity())
                    .price(itemDto.getPrice())
                    .build();

            order.getItems().add(orderItem);
            
            // Accumulate total: price * quantity
            BigDecimal itemTotal = itemDto.getPrice().multiply(BigDecimal.valueOf(itemDto.getQuantity()));
            total = total.add(itemTotal);
        }

        order.setTotal(total);

        return orderRepository.save(order);
    }

    public List<Order> getUserOrders(String email) {
        return orderRepository.findByEmailOrderByCreatedAtDesc(email);
    }

    public List<Order> getUserOrdersById(UUID userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public Order updateOrderStatus(String orderId, String status, String trackingNo) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found with reference: " + orderId));

        if (status != null && !status.trim().isEmpty()) {
            order.setStatus(status.trim());
        }
        if (trackingNo != null && !trackingNo.trim().isEmpty()) {
            order.setTrackingNo(trackingNo.trim());
        }

        return orderRepository.save(order);
    }
}
