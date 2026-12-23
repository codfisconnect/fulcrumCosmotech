package com.fulcrum.cosmotech.config;

import com.fulcrum.cosmotech.model.User;
import com.fulcrum.cosmotech.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Optionally creates the first administrator account.
 *
 * <p>Seeding only happens when both {@code SEED_ADMIN_EMAIL} and
 * {@code SEED_ADMIN_PASSWORD} are set in the environment and no user with
 * that email exists yet. No accounts or passwords are hard-coded, and
 * existing users are never modified. Remove the seed variables from the
 * environment after the first successful start.</p>
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String seedAdminEmail;
    private final String seedAdminPassword;
    private final String seedAdminName;

    public DataInitializer(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.admin-email:}") String seedAdminEmail,
            @Value("${app.seed.admin-password:}") String seedAdminPassword,
            @Value("${app.seed.admin-name:System Administrator}") String seedAdminName) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedAdminEmail = seedAdminEmail;
        this.seedAdminPassword = seedAdminPassword;
        this.seedAdminName = seedAdminName;
    }

    @Override
    public void run(String... args) {
        if (seedAdminEmail == null || seedAdminEmail.isBlank()
                || seedAdminPassword == null || seedAdminPassword.isBlank()) {
            return;
        }
        String email = seedAdminEmail.trim().toLowerCase();
        if (userRepository.findByEmail(email).isPresent()) {
            return;
        }
        User admin = User.builder()
                .email(email)
                .passwordHash(passwordEncoder.encode(seedAdminPassword))
                .fullName(seedAdminName)
                .clinicName("Fulcrum Cosmotech")
                .role("ADMIN")
                .build();
        userRepository.save(admin);
        log.info("Seeded initial administrator account for {}", email);
    }
}
