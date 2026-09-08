package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "quote_requests")
public class QuoteRequest {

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

    @Column(name = "clinic_name")
    private String clinicName;

    private String city;

    @Column(name = "interested_device", nullable = false)
    private String interestedDevice;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(nullable = false)
    private String status = "New";

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public QuoteRequest() {}

    public QuoteRequest(UUID id, User user, String fullName, String email, String phone, String clinicName,
                        String city, String interestedDevice, String notes, String status, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.clinicName = clinicName;
        this.city = city;
        this.interestedDevice = interestedDevice;
        this.notes = notes;
        this.status = status;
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

    public String getClinicName() { return clinicName; }
    public void setClinicName(String clinicName) { this.clinicName = clinicName; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getInterestedDevice() { return interestedDevice; }
    public void setInterestedDevice(String interestedDevice) { this.interestedDevice = interestedDevice; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static QuoteRequestBuilder builder() {
        return new QuoteRequestBuilder();
    }

    public static class QuoteRequestBuilder {
        private UUID id;
        private User user;
        private String fullName;
        private String email;
        private String phone;
        private String clinicName;
        private String city;
        private String interestedDevice;
        private String notes;
        private String status = "New";
        private LocalDateTime createdAt;

        public QuoteRequestBuilder id(UUID id) { this.id = id; return this; }
        public QuoteRequestBuilder user(User user) { this.user = user; return this; }
        public QuoteRequestBuilder fullName(String fullName) { this.fullName = fullName; return this; }
        public QuoteRequestBuilder email(String email) { this.email = email; return this; }
        public QuoteRequestBuilder phone(String phone) { this.phone = phone; return this; }
        public QuoteRequestBuilder clinicName(String clinicName) { this.clinicName = clinicName; return this; }
        public QuoteRequestBuilder city(String city) { this.city = city; return this; }
        public QuoteRequestBuilder interestedDevice(String interestedDevice) { this.interestedDevice = interestedDevice; return this; }
        public QuoteRequestBuilder notes(String notes) { this.notes = notes; return this; }
        public QuoteRequestBuilder status(String status) { this.status = status; return this; }
        public QuoteRequestBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public QuoteRequest build() {
            return new QuoteRequest(id, user, fullName, email, phone, clinicName, city, interestedDevice, notes, status, createdAt);
        }
    }
}
