package com.safecarespace.config;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.validation.StrongPasswordValidator;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Controlled provisioning for the three independent SafeCare Space administrator accounts
 * (Admin 1, Admin 2, Admin 3). Strictly enforces a maximum of 3 ADMIN accounts.
 * Disabled by default (app.bootstrap.enabled=false); never hardcodes passwords in source code.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    public static final int MAX_ADMIN_ACCOUNTS = 3;

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AdminBootstrapProperties properties;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AdminBootstrapProperties properties
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.properties = properties;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!properties.isEnabled()) {
            return;
        }

        List<AdminBootstrapProperties.AdminSeedAccount> configuredAdmins = properties.getAdmins()
                .stream()
                .filter(AdminBootstrapProperties.AdminSeedAccount::isConfigured)
                .toList();

        if (configuredAdmins.size() > MAX_ADMIN_ACCOUNTS) {
            throw new IllegalStateException(
                    "SafeCare Space permits at most " + MAX_ADMIN_ACCOUNTS + " administrator accounts."
            );
        }

        if (properties.isSyncDevAdmins() && !configuredAdmins.isEmpty()) {
            Set<String> configuredEmails = configuredAdmins.stream()
                    .map(seed -> seed.getEmail().trim().toLowerCase())
                    .collect(Collectors.toSet());
            for (User existingAdmin : userRepository.findByRole(UserRole.ADMIN)) {
                if (!configuredEmails.contains(existingAdmin.getEmail().toLowerCase())) {
                    userRepository.delete(existingAdmin);
                    log.info("Removed stale dev admin account ({}) before provisioning configured admins.",
                            existingAdmin.getEmail());
                }
            }
        }

        StrongPasswordValidator passwordValidator = new StrongPasswordValidator();

        for (AdminBootstrapProperties.AdminSeedAccount seed : configuredAdmins) {
            String normalizedEmail = seed.getEmail().trim().toLowerCase();
            if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
                continue;
            }

            if (userRepository.countByRole(UserRole.ADMIN) >= MAX_ADMIN_ACCOUNTS) {
                log.warn("Admin bootstrap cap reached ({} ADMIN accounts already exist).", MAX_ADMIN_ACCOUNTS);
                break;
            }

            if (!passwordValidator.isValid(seed.getPassword(), null)) {
                throw new IllegalStateException(
                        "Configured bootstrap admin password does not meet password strength requirements."
                );
            }

            User admin = new User();
            admin.setFullName(seed.getFullName().trim());
            admin.setEmail(normalizedEmail);
            admin.setPhone((seed.getPhone() == null || seed.getPhone().isBlank())
                    ? "+0000000000"
                    : seed.getPhone().trim());
            admin.setPasswordHash(passwordEncoder.encode(seed.getPassword()));
            admin.setRole(UserRole.ADMIN);
            admin.setAccountStatus(AccountStatus.ACTIVE);

            userRepository.save(admin);
            log.info("Controlled admin bootstrap provisioned ACTIVE ADMIN account ({}).", seed.getFullName().trim());
        }
    }
}
