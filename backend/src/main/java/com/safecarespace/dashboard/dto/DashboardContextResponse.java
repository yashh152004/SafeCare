package com.safecarespace.dashboard.dto;

import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;

import java.util.UUID;

/**
 * Minimal workspace context DTO returned by Phase 1B role-scoped dashboard endpoints.
 * Contains no business metrics or cross-phase domain data.
 */
public record DashboardContextResponse(
        UUID userId,
        String fullName,
        String email,
        UserRole role,
        AccountStatus accountStatus,
        String workspaceTitle,
        String message
) {
}
