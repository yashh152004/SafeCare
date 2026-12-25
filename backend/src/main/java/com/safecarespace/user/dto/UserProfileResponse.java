package com.safecarespace.user.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.safecarespace.common.enums.AccountStatus;
import com.safecarespace.common.enums.UserRole;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/**
 * Safe user profile DTO returned by authentication and user endpoints.
 * Intentionally excludes passwordHash and certificateReference.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record UserProfileResponse(
        UUID id,
        String fullName,
        String email,
        String phone,
        UserRole role,
        AccountStatus accountStatus,
        LocalDate dateOfBirth,
        String gender,
        String registrationNumber,
        String specialisation,
        String qualification,
        String organisation,
        Instant createdAt,
        Instant updatedAt
) {
}
