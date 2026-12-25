package com.safecarespace.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.Instant;
import java.util.Map;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ApiErrorResponse(
        int status,
        String code,
        String message,
        Map<String, String> fieldErrors,
        Instant timestamp
) {
    public static ApiErrorResponse of(int status, String code, String message) {
        return new ApiErrorResponse(status, code, message, null, Instant.now());
    }

    public static ApiErrorResponse withFieldErrors(
            int status,
            String code,
            String message,
            Map<String, String> fieldErrors
    ) {
        return new ApiErrorResponse(status, code, message, fieldErrors, Instant.now());
    }
}
