package com.safecarespace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

/**
 * Entry point for the SafeCare Space Spring Boot backend.
 */
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class SafeCareSpaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(SafeCareSpaceApplication.class, args);
    }
}
