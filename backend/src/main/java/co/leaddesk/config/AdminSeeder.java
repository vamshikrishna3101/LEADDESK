package co.leaddesk.config;

import co.leaddesk.entity.AdminUser;
import co.leaddesk.repository.AdminUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds exactly one admin account from ADMIN_EMAIL / ADMIN_PASSWORD env vars if none exists
 * yet. This is NOT a hardcoded credential check in the auth path — the password is hashed with
 * the same Argon2id encoder used everywhere else and stored as a real row, authenticated
 * through the normal DaoAuthenticationProvider / session flow like any other user would be.
 */
@Component
@RequiredArgsConstructor
public class AdminSeeder implements CommandLineRunner {

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.password}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (adminUserRepository.existsByEmail(adminEmail)) return;

        AdminUser admin = new AdminUser();
        admin.setEmail(adminEmail);
        admin.setPasswordHash(passwordEncoder.encode(adminPassword));
        adminUserRepository.save(admin);
    }
}
