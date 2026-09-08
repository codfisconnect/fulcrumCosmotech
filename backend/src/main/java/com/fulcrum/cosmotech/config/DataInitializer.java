package com.fulcrum.cosmotech.config;

import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        seedUsers();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            // Seed Admin 1
            User admin = User.builder()
                    .email("admin@fulcrum.com")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .fullName("System Administrator")
                    .phone("+91 99999 88888")
                    .clinicName("Fulcrum Cosmotech")
                    .role("ADMIN")
                    .build();
            userRepository.save(admin);

            // Seed Admin 2 (proving multiple admin accounts support)
            User admin2 = User.builder()
                    .email("admin2@fulcrum.com")
                    .passwordHash(passwordEncoder.encode("admin123"))
                    .fullName("Operations Manager")
                    .phone("+91 99999 77777")
                    .clinicName("Fulcrum Cosmotech")
                    .role("ADMIN")
                    .build();
            userRepository.save(admin2);

            // Seed B2B User (Customer)
            User practitioner = User.builder()
                    .email("user@fulcrum.com")
                    .passwordHash(passwordEncoder.encode("user123"))
                    .fullName("Dr. Rajesh Varma")
                    .phone("+91 98765 43210")
                    .clinicName("Aura Medical Aesthetics")
                    .role("CUSTOMER")
                    .build();
            userRepository.save(practitioner);

            System.out.println("Seeded Default Accounts: admin@fulcrum.com / admin2@fulcrum.com / user@fulcrum.com");
        } else {
            // Self-healing block to correct roles of existing users in the database
            userRepository.findByEmail("admin@fulcrum.com").ifPresent(user -> {
                if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
                    user.setRole("ADMIN");
                    user.setPasswordHash(passwordEncoder.encode("admin123"));
                    userRepository.save(user);
                    System.out.println("Reset admin@fulcrum.com role to ADMIN");
                }
            });
            userRepository.findByEmail("admin2@fulcrum.com").ifPresent(user -> {
                if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
                    user.setRole("ADMIN");
                    user.setPasswordHash(passwordEncoder.encode("admin123"));
                    userRepository.save(user);
                    System.out.println("Reset admin2@fulcrum.com role to ADMIN");
                }
            });
            userRepository.findByEmail("user@fulcrum.com").ifPresent(user -> {
                if (!"CUSTOMER".equalsIgnoreCase(user.getRole())) {
                    user.setRole("CUSTOMER");
                    user.setPasswordHash(passwordEncoder.encode("user123"));
                    userRepository.save(user);
                    System.out.println("Reset user@fulcrum.com role to CUSTOMER");
                }
            });
        }
    }
}
