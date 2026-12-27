package com.safecarespace.approval.dto;

import com.safecarespace.common.enums.ApprovalDecision;

import java.time.Instant;
import java.util.UUID;

public record ApprovalVoteResponse(
        UUID id,
        UUID adminUserId,
        String adminName,
        String adminEmail,
        ApprovalDecision decision,
        String reason,
        Instant decidedAt
) {
}
