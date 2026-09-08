package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class Order {

    @Id
    private String id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private BigDecimal total;

    @Column(nullable = false)
    private String status = "Processing";

    @Column(name = "tracking_no")
    private String trackingNo;

    @Column(name = "est_delivery")
    private LocalDate estDelivery;

    @Column(nullable = false)
    private String address;

    @Column(nullable = false)
    private String city;

    @Column(name = "postal_code", nullable = false)
    private String postalCode;

    @Column(name = "payment_method", nullable = false)
    private String paymentMethod;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Order() {}

    public Order(String id, User user, String customerName, String email, LocalDate date, BigDecimal total,
                 String status, String trackingNo, LocalDate estDelivery, String address, String city,
                 String postalCode, String paymentMethod, List<OrderItem> items, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.customerName = customerName;
        this.email = email;
        this.date = date;
        this.total = total;
        this.status = status;
        this.trackingNo = trackingNo;
        this.estDelivery = estDelivery;
        this.address = address;
        this.city = city;
        this.postalCode = postalCode;
        this.paymentMethod = paymentMethod;
        this.items = items != null ? items : new ArrayList<>();
        this.createdAt = createdAt;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }

    public BigDecimal getTotal() { return total; }
    public void setTotal(BigDecimal total) { this.total = total; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getTrackingNo() { return trackingNo; }
    public void setTrackingNo(String trackingNo) { this.trackingNo = trackingNo; }

    public LocalDate getEstDelivery() { return estDelivery; }
    public void setEstDelivery(LocalDate estDelivery) { this.estDelivery = estDelivery; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getPostalCode() { return postalCode; }
    public void setPostalCode(String postalCode) { this.postalCode = postalCode; }

    public String getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }

    public List<OrderItem> getItems() { return items; }
    public void setItems(List<OrderItem> items) { this.items = items; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static OrderBuilder builder() {
        return new OrderBuilder();
    }

    public static class OrderBuilder {
        private String id;
        private User user;
        private String customerName;
        private String email;
        private LocalDate date;
        private BigDecimal total;
        private String status = "Processing";
        private String trackingNo;
        private LocalDate estDelivery;
        private String address;
        private String city;
        private String postalCode;
        private String paymentMethod;
        private List<OrderItem> items = new ArrayList<>();
        private LocalDateTime createdAt;

        public OrderBuilder id(String id) { this.id = id; return this; }
        public OrderBuilder user(User user) { this.user = user; return this; }
        public OrderBuilder customerName(String customerName) { this.customerName = customerName; return this; }
        public OrderBuilder email(String email) { this.email = email; return this; }
        public OrderBuilder date(LocalDate date) { this.date = date; return this; }
        public OrderBuilder total(BigDecimal total) { this.total = total; return this; }
        public OrderBuilder status(String status) { this.status = status; return this; }
        public OrderBuilder trackingNo(String trackingNo) { this.trackingNo = trackingNo; return this; }
        public OrderBuilder estDelivery(LocalDate estDelivery) { this.estDelivery = estDelivery; return this; }
        public OrderBuilder address(String address) { this.address = address; return this; }
        public OrderBuilder city(String city) { this.city = city; return this; }
        public OrderBuilder postalCode(String postalCode) { this.postalCode = postalCode; return this; }
        public OrderBuilder paymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; return this; }
        public OrderBuilder items(List<OrderItem> items) { this.items = items; return this; }
        public OrderBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Order build() {
            return new Order(id, user, customerName, email, date, total, status, trackingNo, estDelivery, address, city, postalCode, paymentMethod, items, createdAt);
        }
    }
}
