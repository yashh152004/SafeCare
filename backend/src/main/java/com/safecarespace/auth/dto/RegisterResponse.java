package com.safecarespace.auth.dto;

import com.safecarespace.common.enums.AccountStatus;

public record RegisterResponse(
        String message,
        AccountStatus status
) {
}
