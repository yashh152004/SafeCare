package com.safecarespace.approval.dto;

import com.safecarespace.common.enums.ApprovalDecision;
import com.safecarespace.common.enums.ApprovalStatus;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** What an admin sees about a restricted-record request. The record's title and text are never included. */
public record AccessRequestResponse(
        UUID id,
        ApprovalStatus status,
        String doctorName,
        String patientName,
        String recordAuthorName,
        Instant recordCreatedAt,
        String accessReason,
        int approvalsCount,
        int requiredApprovals,
        List<String> approvedBy,
        ApprovalDecision currentAdminDecision,
        String rejectionReason,
        Instant createdAt,
        Instant expiresAt
) {
}
