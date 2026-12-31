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

        if (configuredAdmins.isEmpty()) {
            log.warn("Admin bootstrap is enabled, but no admin passwords are configured. Set APP_BOOTSTRAP_ADMIN_1/2/3_PASSWORD in backend/.env.");
            return;
        }

        if (configuredAdmins.size() > MAX_ADMIN_ACCOUNTS) {
            throw new IllegalStateException(
                    "SafeCare Space permits at most " + MAX_ADMIN_ACCOUNTS + " administrator accounts."
            );
        }

        List<User> staleAdmins = new java.util.ArrayList<>();
        if (properties.isSyncDevAdmins()) {
            Set<String> configuredEmails = configuredAdmins.stream()
                    .map(seed -> seed.getEmail().trim().toLowerCase())
                    .collect(Collectors.toSet());
            for (User existingAdmin : userRepository.findByRole(UserRole.ADMIN)) {
                if (!configuredEmails.contains(existingAdmin.getEmail().toLowerCase())) {
                    staleAdmins.add(existingAdmin);
                }
            }
        }

        StrongPasswordValidator passwordValidator = new StrongPasswordValidator();

        for (AdminBootstrapProperties.AdminSeedAccount seed : configuredAdmins) {
            String normalizedEmail = seed.getEmail().trim().toLowerCase();
            var existingOpt = userRepository.findByEmailIgnoreCase(normalizedEmail);
            if (existingOpt.isPresent()) {
                if (properties.isSyncDevAdmins()) {
                    User existing = existingOpt.get();
                    if (!passwordValidator.isValid(seed.getPassword(), null)) {
                        throw new IllegalStateException(
                                "Configured bootstrap admin password does not meet password strength requirements."
                        );
                    }
                    boolean changed = false;
                    if (!passwordEncoder.matches(seed.getPassword(), existing.getPasswordHash())) {
                        existing.setPasswordHash(passwordEncoder.encode(seed.getPassword()));
                        changed = true;
                    }
                    if (!seed.getFullName().trim().equals(existing.getFullName())) {
                        existing.setFullName(seed.getFullName().trim());
                        changed = true;
                    }
                    if (existing.getAccountStatus() != AccountStatus.ACTIVE) {
                        existing.setAccountStatus(AccountStatus.ACTIVE);
                        changed = true;
                    }
                    if (changed) {
                        userRepository.save(existing);
                        log.info("Synced dev admin account ({}).", seed.getFullName().trim());
                    }
                }
                continue;
            }

            if (!passwordValidator.isValid(seed.getPassword(), null)) {
                throw new IllegalStateException(
                        "Configured bootstrap admin password does not meet password strength requirements."
                );
            }

            if (properties.isSyncDevAdmins() && !staleAdmins.isEmpty()) {
                User migrated = staleAdmins.remove(0);
                String previousEmail = migrated.getEmail();
                migrated.setFullName(seed.getFullName().trim());
                migrated.setEmail(normalizedEmail);
                migrated.setPhone((seed.getPhone() == null || seed.getPhone().isBlank())
                        ? "+0000000000"
                        : seed.getPhone().trim());
                migrated.setPasswordHash(passwordEncoder.encode(seed.getPassword()));
                migrated.setRole(UserRole.ADMIN);
                migrated.setAccountStatus(AccountStatus.ACTIVE);
                userRepository.save(migrated);
                log.info("Migrated stale dev admin account ({}) to configured admin ({}).",
                        previousEmail, normalizedEmail);
                continue;
            }

            if (userRepository.countByRole(UserRole.ADMIN) >= MAX_ADMIN_ACCOUNTS) {
                log.warn("Admin bootstrap cap reached ({} ADMIN accounts already exist).", MAX_ADMIN_ACCOUNTS);
                break;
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

        if (properties.isSyncDevAdmins()) {
            for (User leftover : staleAdmins) {
                try {
                    userRepository.delete(leftover);
                    log.info("Removed extra stale dev admin account ({}).", leftover.getEmail());
                } catch (Exception ex) {
                    leftover.setAccountStatus(AccountStatus.SUSPENDED);
                    userRepository.save(leftover);
                    log.warn("Suspended extra stale dev admin account ({}) because it has linked history.",
                            leftover.getEmail());
                }
            }
        }
    }
}
