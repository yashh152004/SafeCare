package com.safecarespace.auth.dto;

import com.safecarespace.user.dto.UserProfileResponse;

public record LoginResponse(
        String message,
        UserProfileResponse user
) {
}
