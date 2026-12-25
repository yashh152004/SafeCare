package com.safecarespace.security;

import com.safecarespace.common.enums.UserRole;
import com.safecarespace.common.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

/**
 * Central authenticated user context utility.
 * Always derives identity and role exclusively from the server-validated Spring SecurityContext,
 * never from frontend-submitted headers, query parameters, or payloads.
 */
@Component
public class CurrentUserProvider {

    public AuthenticatedUserPrincipal requireCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof AuthenticatedUserPrincipal principal)) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "UNAUTHORIZED",
                    "Authentication is required to access this resource."
            );
        }
        return principal;
    }

    public UUID getCurrentUserId() {
        return requireCurrentUser().getUserId();
    }

    public UserRole getCurrentUserRole() {
        return requireCurrentUser().getRole();
    }

    public String getCurrentUserEmail() {
        return requireCurrentUser().getEmail();
    }
}
