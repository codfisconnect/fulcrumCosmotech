package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "enquiries")
public class Enquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "full_name", nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String email;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String subject;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String message;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public Enquiry() {}

    public Enquiry(UUID id, User user, String fullName, String email, String phone, String subject,
                   String message, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.subject = subject;
        this.message = message;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getSubject() { return subject; }
    public void setSubject(String subject) { this.subject = subject; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static EnquiryBuilder builder() {
        return new EnquiryBuilder();
    }

    public static class EnquiryBuilder {
        private UUID id;
        private User user;
        private String fullName;
        private String email;
        private String phone;
        private String subject;
        private String message;
        private LocalDateTime createdAt;

        public EnquiryBuilder id(UUID id) { this.id = id; return this; }
        public EnquiryBuilder user(User user) { this.user = user; return this; }
        public EnquiryBuilder fullName(String fullName) { this.fullName = fullName; return this; }
        public EnquiryBuilder email(String email) { this.email = email; return this; }
        public EnquiryBuilder phone(String phone) { this.phone = phone; return this; }
        public EnquiryBuilder subject(String subject) { this.subject = subject; return this; }
        public EnquiryBuilder message(String message) { this.message = message; return this; }
        public EnquiryBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public Enquiry build() {
            return new Enquiry(id, user, fullName, email, phone, subject, message, createdAt);
        }
    }
}
