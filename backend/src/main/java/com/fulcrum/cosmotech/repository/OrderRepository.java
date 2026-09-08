package com.fulcrum.cosmotech.repository;

import com.fulcrum.cosmotech.model.Order;
import com.fulcrum.cosmotech.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {
    List<Order> findByUserOrderByCreatedAtDesc(User user);
    List<Order> findAllByOrderByCreatedAtDesc();
    long countByStatusIgnoreCase(String status);
}
