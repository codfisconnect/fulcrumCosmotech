package com.fulcrum.cosmotech.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "academy_applications")
public class AcademyApplication {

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
    private String qualification;

    @Column(name = "course_title", nullable = false)
    private String courseTitle;

    private String city;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public AcademyApplication() {}

    public AcademyApplication(UUID id, User user, String fullName, String email, String phone, String qualification,
                              String courseTitle, String city, LocalDateTime createdAt) {
        this.id = id;
        this.user = user;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.qualification = qualification;
        this.courseTitle = courseTitle;
        this.city = city;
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

    public String getQualification() { return qualification; }
    public void setQualification(String qualification) { this.qualification = qualification; }

    public String getCourseTitle() { return courseTitle; }
    public void setCourseTitle(String courseTitle) { this.courseTitle = courseTitle; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public static AcademyApplicationBuilder builder() {
        return new AcademyApplicationBuilder();
    }

    public static class AcademyApplicationBuilder {
        private UUID id;
        private User user;
        private String fullName;
        private String email;
        private String phone;
        private String qualification;
        private String courseTitle;
        private String city;
        private LocalDateTime createdAt;

        public AcademyApplicationBuilder id(UUID id) { this.id = id; return this; }
        public AcademyApplicationBuilder user(User user) { this.user = user; return this; }
        public AcademyApplicationBuilder fullName(String fullName) { this.fullName = fullName; return this; }
        public AcademyApplicationBuilder email(String email) { this.email = email; return this; }
        public AcademyApplicationBuilder phone(String phone) { this.phone = phone; return this; }
        public AcademyApplicationBuilder qualification(String qualification) { this.qualification = qualification; return this; }
        public AcademyApplicationBuilder courseTitle(String courseTitle) { this.courseTitle = courseTitle; return this; }
        public AcademyApplicationBuilder city(String city) { this.city = city; return this; }
        public AcademyApplicationBuilder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }

        public AcademyApplication build() {
            return new AcademyApplication(id, user, fullName, email, phone, qualification, courseTitle, city, createdAt);
        }
    }
}
