package com.safecarespace.config;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.validation.StrongPasswordValidator;
import com.safecarespace.user.entity.User;
import com.safecarespace.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Controlled initial administrator provisioning via environment variables.
 * Disabled by default (app.bootstrap.admin.enabled=false).
 * Never hardcodes administrator credentials.
 */
@Component
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean enabled;
    private final String fullName;
    private final String email;
    private final String phone;
    private final String password;

    public AdminBootstrapRunner(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.bootstrap.admin.enabled:false}") boolean enabled,
            @Value("${app.bootstrap.admin.full-name:}") String fullName,
            @Value("${app.bootstrap.admin.email:}") String email,
            @Value("${app.bootstrap.admin.phone:}") String phone,
            @Value("${app.bootstrap.admin.password:}") String password
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.enabled = enabled;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!enabled) {
            return;
        }
        if (email == null || email.isBlank() || password == null || password.isBlank()
                || fullName == null || fullName.isBlank()) {
            throw new IllegalStateException(
                    "APP_BOOTSTRAP_ADMIN_ENABLED is true, but APP_BOOTSTRAP_ADMIN_NAME, " +
                            "APP_BOOTSTRAP_ADMIN_EMAIL, and APP_BOOTSTRAP_ADMIN_PASSWORD must be provided."
            );
        }

        StrongPasswordValidator validator = new StrongPasswordValidator();
        if (!validator.isValid(password, null)) {
            throw new IllegalStateException(
                    "APP_BOOTSTRAP_ADMIN_PASSWORD does not meet password strength requirements."
            );
        }

        String normalizedEmail = email.trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            log.info("Controlled admin bootstrap skipped: account already exists for configured admin email.");
            return;
        }

        User admin = new User();
        admin.setFullName(fullName.trim());
        admin.setEmail(normalizedEmail);
        admin.setPhone((phone == null || phone.isBlank()) ? "+0000000000" : phone.trim());
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setRole(UserRole.ADMIN);
        admin.setAccountStatus(AccountStatus.ACTIVE);

        userRepository.save(admin);
        log.info("Controlled admin bootstrap provisioned an ACTIVE ADMIN account.");
    }
}
